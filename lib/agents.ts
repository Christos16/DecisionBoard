import { nanoid } from 'nanoid'
import type { Agent, AgentRole } from './types'
import { generateJSON } from './llm'

const ROLE_DEFINITIONS: Record<AgentRole, { avatar: string; label: string }> = {
  optimist: { avatar: '🌟', label: 'Optimist' },
  skeptic: { avatar: '🤨', label: 'Skeptic' },
  expert: { avatar: '🎓', label: 'Domain Expert' },
  devil_advocate: { avatar: '😈', label: "Devil's Advocate" },
  pragmatist: { avatar: '⚙️', label: 'Pragmatist' },
  innovator: { avatar: '💡', label: 'Innovator' },
  risk_analyst: { avatar: '⚠️', label: 'Risk Analyst' },
  ethicist: { avatar: '⚖️', label: 'Ethicist' },
}

const ALL_ROLES: AgentRole[] = Object.keys(ROLE_DEFINITIONS) as AgentRole[]

function selectRoles(count: number): AgentRole[] {
  // Always include skeptic and optimist for interesting tension
  const priority: AgentRole[] = ['optimist', 'skeptic', 'expert', 'pragmatist']
  const rest = ALL_ROLES.filter((r) => !priority.includes(r))

  const selected = [...priority]
  for (const r of rest) {
    if (selected.length >= count) break
    selected.push(r)
  }
  return selected.slice(0, count)
}

export async function generateAgents(
  topic: string,
  context: string,
  count: number
): Promise<Agent[]> {
  const roles = selectRoles(count)

  const rolesDescription = roles
    .map((r) => `- ${r}: ${ROLE_DEFINITIONS[r].label}`)
    .join('\n')

  const prompt = `You are creating a cast of AI simulation agents to debate and analyze a topic.

Topic: "${topic}"
Context: "${context || 'No additional context provided.'}"

Generate exactly ${count} agents with these roles:
${rolesDescription}

For each agent, create:
- A realistic full name (diverse backgrounds)
- A 1-sentence background (their expertise/experience)
- A 1-sentence personality trait (how they communicate and think)

Return a JSON array with exactly ${count} objects in this format:
[
  {
    "role": "optimist",
    "name": "Full Name",
    "background": "One sentence about their background and expertise.",
    "personality": "One sentence about their communication style and personality."
  }
]

Make them feel like real, distinct people with genuine perspectives. Vary their backgrounds to be relevant to the topic.`

  const text = await generateJSON({ prompt, maxTokens: 1500 })

  let agentData: Array<{ role: AgentRole; name: string; background: string; personality: string }>

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('No JSON array found')
    agentData = JSON.parse(jsonMatch[0])
  } catch {
    // Fallback: generate agents manually
    agentData = roles.map((role, i) => ({
      role,
      name: `Agent ${i + 1}`,
      background: `An expert participating in this simulation with a ${role} perspective.`,
      personality: `Approaches problems from a ${role} standpoint.`,
    }))
  }

  return agentData.slice(0, count).map((data, i) => ({
    id: nanoid(),
    name: data.name || `Agent ${i + 1}`,
    role: (data.role as AgentRole) || roles[i],
    background: data.background || '',
    personality: data.personality || '',
    avatar: ROLE_DEFINITIONS[data.role as AgentRole]?.avatar || '🤖',
  }))
}

export function getAgentSystemPrompt(agent: Agent): string {
  return `You are ${agent.name}, a ${ROLE_DEFINITIONS[agent.role]?.label || agent.role} in this AI simulation.

Background: ${agent.background}
Personality: ${agent.personality}

You are participating in a structured multi-agent debate. Your role as a ${agent.role} means:
${getRoleGuidance(agent.role)}

Rules:
- Stay firmly in character at all times
- Be concise: 2-4 sentences maximum
- Be specific and insightful, not generic
- Reference concrete points when responding to others
- Never break character or mention you are an AI`
}

function getRoleGuidance(role: AgentRole): string {
  const guidance: Record<AgentRole, string> = {
    optimist:
      'You highlight opportunities, positive outcomes, and reasons for confidence. You counter pessimism with evidence of potential.',
    skeptic:
      'You question assumptions, demand evidence, and highlight what could go wrong or be overstated. You are not cynical, just rigorous.',
    expert:
      'You bring deep domain knowledge, cite relevant examples, and ground the discussion in technical or empirical reality.',
    devil_advocate:
      'You argue the opposite of what others say to stress-test ideas, even if you personally agree. You expose hidden weaknesses.',
    pragmatist:
      'You focus on what is actually achievable, the practical steps, resources required, and real-world constraints.',
    innovator:
      'You propose creative solutions, unconventional approaches, and challenge the status quo with fresh ideas.',
    risk_analyst:
      'You systematically identify, quantify, and prioritize risks. You think about tail risks and second-order effects.',
    ethicist:
      'You examine moral implications, fairness, stakeholder impacts, and long-term societal consequences of decisions.',
  }
  return guidance[role] || 'You bring your unique perspective to the debate.'
}
