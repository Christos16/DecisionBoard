import { NextRequest, NextResponse } from 'next/server'
import { nanoid } from 'nanoid'
import type { Simulation } from '@/lib/types'
import { setSimulation, broadcast } from '@/lib/store'
import { generateAgents } from '@/lib/agents'
import { runSimulation } from '@/lib/simulation'
import { hasApiKey } from '@/lib/anthropic'
import { getClientIp, rateLimit, SIMULATION_LIMITS } from '@/lib/security'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!hasApiKey()) {
    return NextResponse.json(
      {
        error: 'No API key configured',
        message: 'Please set ANTHROPIC_API_KEY or OPENAI_API_KEY in your environment variables.',
      },
      { status: 400 }
    )
  }

  const clientIp = getClientIp(req)
  const limit = rateLimit(clientIp)
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many requests',
        message: `Please wait ${limit.retryAfterSeconds} seconds before starting another simulation.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    )
  }

  let body: { topic?: string; context?: string; question?: string; agentCount?: number }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { topic, context = '', question = '', agentCount = 6 } = body

  if (!topic || typeof topic !== 'string') {
    return NextResponse.json({ error: 'A topic is required' }, { status: 400 })
  }

  const normalizedTopic = topic.trim()
  const normalizedQuestion = typeof question === 'string' ? question.trim() : ''
  const normalizedContext = typeof context === 'string' ? context.trim() : ''

  if (
    normalizedTopic.length < SIMULATION_LIMITS.topicMin ||
    normalizedTopic.length > SIMULATION_LIMITS.topicMax
  ) {
    return NextResponse.json(
      {
        error: `Topic must be between ${SIMULATION_LIMITS.topicMin} and ${SIMULATION_LIMITS.topicMax} characters.`,
      },
      { status: 400 }
    )
  }

  if (normalizedQuestion.length > SIMULATION_LIMITS.questionMax) {
    return NextResponse.json(
      { error: `Question must be ${SIMULATION_LIMITS.questionMax} characters or fewer.` },
      { status: 400 }
    )
  }

  if (normalizedContext.length > SIMULATION_LIMITS.contextMax) {
    return NextResponse.json(
      { error: `Context must be ${SIMULATION_LIMITS.contextMax} characters or fewer.` },
      { status: 400 }
    )
  }

  const requestedCount = typeof agentCount === 'number' ? agentCount : SIMULATION_LIMITS.agentMin
  const clampedCount = Math.min(
    SIMULATION_LIMITS.agentMax,
    Math.max(SIMULATION_LIMITS.agentMin, Math.round(requestedCount))
  )

  const id = nanoid()
  const shareToken = nanoid(24)

  // Generate agents first
  let agents
  try {
    agents = await generateAgents(normalizedTopic, normalizedContext, clampedCount)
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to generate agents',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }

  const simulation: Simulation = {
    id,
    shareToken,
    topic: normalizedTopic,
    context: normalizedContext,
    question: normalizedQuestion || normalizedTopic,
    agents,
    messages: [],
    status: 'pending',
    report: null,
    createdAt: Date.now(),
  }

  setSimulation(simulation)

  // Broadcast agents_ready immediately
  // (subscribers will connect via SSE shortly after this response)
  // We store agents in simulation so the SSE route can send them on connect

  // Start simulation in the background.
  queueMicrotask(() => {
    broadcast(id, { type: 'agents_ready', data: { agents } })
    void runSimulation(simulation)
  })

  return NextResponse.json({ id, agents, shareToken })
}
