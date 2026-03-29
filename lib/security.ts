import { createHash, timingSafeEqual } from 'node:crypto'
import type { NextRequest } from 'next/server'
import type { Simulation } from './types'

const WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 5
const requestLog = new Map<string, number[]>()

export const SIMULATION_LIMITS = {
  topicMin: 3,
  topicMax: 300,
  questionMax: 300,
  contextMax: 5000,
  agentMin: 5,
  agentMax: 10,
} as const

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown'
  return req.headers.get('x-real-ip') || 'local'
}

export function rateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now()
  const recent = (requestLog.get(ip) || []).filter((timestamp) => now - timestamp < WINDOW_MS)

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0] || now
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)),
    }
  }

  recent.push(now)
  requestLog.set(ip, recent)
  return { allowed: true, retryAfterSeconds: 0 }
}

export function verifyShareToken(
  simulation: Pick<Simulation, 'shareToken'>,
  candidate: string | null
): boolean {
  if (!candidate) return false

  const expected = Buffer.from(createHash('sha256').update(simulation.shareToken).digest('hex'))
  const received = Buffer.from(createHash('sha256').update(candidate).digest('hex'))

  if (expected.length !== received.length) return false
  return timingSafeEqual(expected, received)
}
