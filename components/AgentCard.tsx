'use client'

import type { Agent, SimulationMessage } from '@/lib/types'
import { cn } from '@/lib/utils'

interface AgentCardProps {
  agent: Agent
  messages: SimulationMessage[]
  isActive?: boolean
}

const ROLE_ACCENT: Record<string, string> = {
  optimist: '#4ade80',
  skeptic: '#fbbf24',
  expert: '#60a5fa',
  devil_advocate: '#f87171',
  pragmatist: '#a1a1aa',
  innovator: '#a78bfa',
  risk_analyst: '#fb923c',
  ethicist: '#2dd4bf',
}

const ROLE_LABELS: Record<string, string> = {
  optimist: 'Optimist',
  skeptic: 'Skeptic',
  expert: 'Expert',
  devil_advocate: "Devil's Adv.",
  pragmatist: 'Pragmatist',
  innovator: 'Innovator',
  risk_analyst: 'Risk Analyst',
  ethicist: 'Ethicist',
}

export function AgentCard({ agent, messages, isActive }: AgentCardProps) {
  const agentMessages = messages.filter((m) => m.agentId === agent.id)
  const messageCount = agentMessages.length
  const accent = ROLE_ACCENT[agent.role] || '#a1a1aa'

  return (
    <div
      className={cn(
        'rounded-lg border p-3 transition-all duration-200 group',
        isActive
          ? 'border-white/10 bg-white/[0.04]'
          : 'border-white/[0.04] bg-white/[0.01] hover:border-white/8 hover:bg-white/[0.025]'
      )}
    >
      <div className="flex items-center gap-2.5">
        {/* Role color dot */}
        <div className="relative flex-shrink-0">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-base"
            style={{ backgroundColor: `${accent}12`, border: `1px solid ${accent}25` }}
          >
            {agent.avatar}
          </div>
          {isActive && (
            <div
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#09090b] animate-live"
              style={{ backgroundColor: accent }}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-xs font-medium text-zinc-200 truncate">{agent.name}</span>
            {isActive && (
              <span className="text-[9px] text-zinc-600 font-mono">reviewing</span>
            )}
          </div>
          <span
            className="text-[9px] font-mono font-medium uppercase tracking-wider"
            style={{ color: `${accent}cc` }}
          >
            {ROLE_LABELS[agent.role] || agent.role}
          </span>
        </div>

        {messageCount > 0 && (
          <span className="text-[9px] text-zinc-700 font-mono flex-shrink-0">{messageCount}</span>
        )}
      </div>

      {agent.background && (
        <p className="text-[10px] text-zinc-600 leading-relaxed mt-2.5 line-clamp-2 pl-[2.375rem]">
          {agent.background}
        </p>
      )}
    </div>
  )
}
