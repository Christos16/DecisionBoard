import { nanoid } from 'nanoid'
import type { Agent, Simulation, SimulationMessage, Report } from './types'
import { streamText, generateJSON } from './llm'
import { getAgentSystemPrompt } from './agents'
import { updateSimulation, broadcast } from './store'

const ROUNDS = 3

function formatMessagesForContext(messages: SimulationMessage[], currentAgentId?: string): string {
  if (messages.length === 0) return 'No previous messages.'

  return messages
    .slice(-12) // Keep last 12 messages to stay within context
    .map((m) => {
      const isMe = m.agentId === currentAgentId ? ' (this is you, from earlier)' : ''
      return `[Round ${m.round}] ${m.agentName}${isMe}: ${m.content}`
    })
    .join('\n\n')
}

async function streamAgentMessage(
  agent: Agent,
  topic: string,
  question: string,
  context: string,
  previousMessages: SimulationMessage[],
  round: number,
  onToken: (chunk: string) => void
): Promise<string> {
  const roundInstructions: Record<number, string> = {
    1: `This is Round 1. Give your INITIAL TAKE on the topic based on your role and background.
       Be direct about your position from the start.`,
    2: `This is Round 2. RESPOND TO at least one specific point made by another participant.
       Reference them by name. Then build on or challenge what was said.`,
    3: `This is Round 3. Give your FINAL REFINED POSITION.
       Acknowledge any points that shifted your thinking. Be conclusive.`,
  }

  const userPrompt = `TOPIC: ${topic}
QUESTION TO ANSWER: ${question || topic}
CONTEXT: ${context || 'No additional context.'}

PREVIOUS DISCUSSION:
${formatMessagesForContext(previousMessages, agent.id)}

${roundInstructions[round] || roundInstructions[3]}

Respond as ${agent.name}. 2-4 sentences maximum. Be specific and insightful.`

  return streamText({
    system: getAgentSystemPrompt(agent),
    prompt: userPrompt,
    maxTokens: 300,
    onToken,
  })
}

async function generateReport(
  simulation: Simulation
): Promise<Report> {
  const transcript = simulation.messages
    .map((m) => `[Round ${m.round}] ${m.agentName} (${m.agentRole}): ${m.content}`)
    .join('\n\n')

  const agentList = simulation.agents
    .map((a) => `- ${a.name} (${a.role})`)
    .join('\n')

  const prompt = `You are a synthesis AI. Analyze the following multi-agent debate and produce a structured report.

TOPIC: ${simulation.topic}
QUESTION: ${simulation.question || simulation.topic}

AGENTS:
${agentList}

FULL TRANSCRIPT:
${transcript}

Produce a JSON report with this exact structure:
{
  "summary": "2-3 sentence overview of the entire debate and its key dynamics",
  "recommendation": "Direct executive recommendation. 2-3 sentences describing the recommended path and why.",
  "keyInsights": ["insight 1", "insight 2", "insight 3", "insight 4", "insight 5"],
  "consensus": "What did the agents broadly agree on? 1-2 sentences.",
  "dissent": "What were the main points of disagreement? 1-2 sentences.",
  "prediction": "Based on the debate, what is the most likely outcome or answer to the question? 2-3 sentences.",
  "keyRisks": ["risk 1", "risk 2", "risk 3"],
  "missingData": ["missing item 1", "missing item 2", "missing item 3"],
  "nextSteps": ["step 1", "step 2", "step 3"],
  "confidenceScore": 73,
  "agentSummaries": [
    {"agentId": "...", "agentName": "...", "position": "One sentence summary of their final position"}
  ]
}

The confidenceScore should be between 0-100 reflecting how confident the panel is in their prediction.
Include all ${simulation.agents.length} agents in agentSummaries.
Return only valid JSON, no markdown code blocks.`

  const text = await generateJSON({ prompt, maxTokens: 2000 })

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found')
    const parsed = JSON.parse(jsonMatch[0])
    return {
      summary: parsed.summary || '',
      recommendation: parsed.recommendation || '',
      keyInsights: parsed.keyInsights || [],
      consensus: parsed.consensus || '',
      dissent: parsed.dissent || '',
      prediction: parsed.prediction || '',
      keyRisks: parsed.keyRisks || [],
      missingData: parsed.missingData || [],
      nextSteps: parsed.nextSteps || [],
      confidenceScore: Math.min(100, Math.max(0, parsed.confidenceScore || 50)),
      agentSummaries: (parsed.agentSummaries || []).map(
        (s: { agentId?: string; agentName?: string; position?: string }) => ({
          agentId: s.agentId || '',
          agentName: s.agentName || '',
          position: s.position || '',
        })
      ),
    }
  } catch {
    return {
      summary: 'The agents completed their debate. See the transcript for details.',
      recommendation: 'Use the discussion to decide on the most practical path, then validate it with a small next step.',
      keyInsights: ['Multiple perspectives were explored', 'Key trade-offs were identified'],
      consensus: 'Agents found some common ground on core issues.',
      dissent: 'Significant disagreement remained on implementation details.',
      prediction: 'The outcome depends heavily on execution and external factors.',
      keyRisks: ['Execution risk', 'Insufficient evidence', 'External conditions may change the outcome'],
      missingData: ['More baseline data is needed before committing to a final path'],
      nextSteps: ['Review the transcript', 'Validate the key assumption', 'Decide on a small test or milestone'],
      confidenceScore: 50,
      agentSummaries: simulation.agents.map((a) => ({
        agentId: a.id,
        agentName: a.name,
        position: `${a.name} provided analysis from a ${a.role} perspective.`,
      })),
    }
  }
}

export async function runSimulation(simulation: Simulation): Promise<void> {
  const { id, agents, topic, question, context } = simulation
  const messages: SimulationMessage[] = []

  const totalSteps = agents.length * ROUNDS + 1 // +1 for report
  let completedSteps = 0

  function getProgress(): number {
    return Math.round((completedSteps / totalSteps) * 100)
  }

  try {
    updateSimulation(id, { status: 'running' })
    broadcast(id, {
      type: 'status_update',
      data: { status: 'running', progress: 0 },
    })

    // Run rounds
    for (let round = 1; round <= ROUNDS; round++) {
      for (const agent of agents) {
        const messageId = nanoid()

        // Signal streaming start so client shows the typing bubble
        broadcast(id, {
          type: 'agent_token_start',
          data: {
            messageId,
            agentId: agent.id,
            agentName: agent.name,
            agentRole: agent.role,
            round,
          },
        })

        const content = await streamAgentMessage(
          agent,
          topic,
          question,
          context,
          messages,
          round,
          (chunk) => {
            broadcast(id, { type: 'agent_token', data: { messageId, chunk } })
          }
        )

        const message: SimulationMessage = {
          id: messageId,
          agentId: agent.id,
          agentName: agent.name,
          agentRole: agent.role,
          content,
          round,
          timestamp: Date.now(),
        }

        messages.push(message)

        // Update the simulation store with the new message
        updateSimulation(id, { messages: [...messages] })

        // Broadcast full committed message (client commits it from streaming state)
        broadcast(id, { type: 'agent_message', data: message })

        completedSteps++
        broadcast(id, {
          type: 'status_update',
          data: { status: 'running', progress: getProgress() },
        })

        // Small delay between messages for readability
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
    }

    // Generate report
    const updatedSimulation = {
      ...simulation,
      messages,
      status: 'running' as const,
    }

    const report = await generateReport(updatedSimulation)

    updateSimulation(id, {
      status: 'completed',
      messages,
      report,
    })

    broadcast(id, { type: 'report_ready', data: report })
    broadcast(id, {
      type: 'status_update',
      data: { status: 'completed', progress: 100 },
    })
    broadcast(id, { type: 'done', data: null })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    updateSimulation(id, {
      status: 'error',
      messages,
      error: errorMessage,
    })
    broadcast(id, { type: 'error', data: { message: errorMessage } })
    broadcast(id, { type: 'done', data: null })
  }
}
