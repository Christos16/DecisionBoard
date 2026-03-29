export type AgentRole =
  | 'optimist'
  | 'skeptic'
  | 'expert'
  | 'devil_advocate'
  | 'pragmatist'
  | 'innovator'
  | 'risk_analyst'
  | 'ethicist'

export interface Agent {
  id: string
  name: string
  role: AgentRole
  background: string
  personality: string
  avatar: string // emoji
}

export interface SimulationMessage {
  id: string
  agentId: string
  agentName: string
  agentRole: string
  content: string
  round: number
  timestamp: number
}

export interface Report {
  summary: string
  recommendation: string
  keyInsights: string[]
  consensus: string
  dissent: string
  prediction: string
  keyRisks: string[]
  missingData: string[]
  nextSteps: string[]
  confidenceScore: number
  agentSummaries: { agentId: string; agentName: string; position: string }[]
}

export interface Simulation {
  id: string
  shareToken: string
  topic: string
  context: string
  question: string
  agents: Agent[]
  messages: SimulationMessage[]
  status: 'pending' | 'running' | 'completed' | 'error'
  report: Report | null
  createdAt: number
  error?: string
}

export type SSEEvent =
  | { type: 'agent_message'; data: SimulationMessage }
  | { type: 'agent_token_start'; data: { messageId: string; agentId: string; agentName: string; agentRole: string; round: number } }
  | { type: 'agent_token'; data: { messageId: string; chunk: string } }
  | { type: 'status_update'; data: { status: Simulation['status']; progress: number } }
  | { type: 'agents_ready'; data: { agents: Agent[] } }
  | { type: 'report_ready'; data: Report }
  | { type: 'done'; data: null }
  | { type: 'error'; data: { message: string } }
