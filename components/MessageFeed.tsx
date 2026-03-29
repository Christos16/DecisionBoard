'use client'

import { useEffect, useRef } from 'react'
import type { Agent, SimulationMessage } from '@/lib/types'

interface MessageFeedProps {
  messages: SimulationMessage[]
  agents: Agent[]
  streamingMessage?: SimulationMessage | null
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
  devil_advocate: "Devil's Advocate",
  pragmatist: 'Pragmatist',
  innovator: 'Innovator',
  risk_analyst: 'Risk Analyst',
  ethicist: 'Ethicist',
}

const ROUND_LABELS: Record<number, { label: string; sub: string }> = {
  1: { label: 'Round 1', sub: 'Initial Positions' },
  2: { label: 'Round 2', sub: 'Cross-Examination' },
  3: { label: 'Round 3', sub: 'Final Positions' },
}

function groupByRound(messages: SimulationMessage[]) {
  const rounds = new Map<number, SimulationMessage[]>()
  for (const msg of messages) {
    if (!rounds.has(msg.round)) rounds.set(msg.round, [])
    rounds.get(msg.round)!.push(msg)
  }
  return rounds
}

function MessageRow({ message, agent, isLatest, isStreaming }: {
  message: SimulationMessage
  agent?: Agent
  isLatest: boolean
  isStreaming?: boolean
}) {
  const accent = ROLE_ACCENT[message.agentRole] || '#a1a1aa'

  return (
    <div className={`flex gap-3 group ${isLatest && !isStreaming ? 'animate-msg-in' : ''}`}>
      {/* Left accent line + avatar */}
      <div className="flex flex-col items-center flex-shrink-0 pt-0.5">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0 relative"
          style={{ backgroundColor: `${accent}10`, border: `1px solid ${accent}20` }}
        >
          {agent?.avatar || '?'}
          {isStreaming && (
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full animate-live"
              style={{ backgroundColor: accent }}
            />
          )}
        </div>
        <div className="flex-1 w-px bg-white/5 mt-2 min-h-[8px]" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pb-5">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="text-sm font-semibold" style={{ color: accent }}>
            {message.agentName}
          </span>
          <span
            className="text-[9px] font-mono uppercase tracking-wider"
            style={{ color: `${accent}70` }}
          >
            {ROLE_LABELS[message.agentRole] || message.agentRole}
          </span>
          {isStreaming && (
            <span className="text-[9px] font-mono text-zinc-600 animate-pulse">typing…</span>
          )}
        </div>
        <p className="text-sm text-zinc-300 leading-relaxed">
          {message.content || (isStreaming ? '\u00a0' : '')}
          {isStreaming && (
            <span
              className="inline-block w-0.5 h-[1em] ml-0.5 align-text-bottom animate-[blink_0.8s_step-end_infinite]"
              style={{ backgroundColor: accent }}
            />
          )}
        </p>
      </div>
    </div>
  )
}

export function MessageFeed({ messages, agents, streamingMessage }: MessageFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(0)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages.length, streamingMessage?.content?.length])

  useEffect(() => {
    prevCountRef.current = messages.length
  }, [messages.length])

  if (messages.length === 0 && !streamingMessage) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div
          className="w-10 h-10 rounded-full border-2 border-t-violet-500 border-white/8 animate-spin mb-5"
          style={{ borderTopColor: '#8b5cf6' }}
        />
        <p className="text-sm text-zinc-600">Your review panel is preparing its positions…</p>
      </div>
    )
  }

  const rounds = groupByRound(messages)
  const sortedRounds = Array.from(rounds.entries()).sort(([a], [b]) => a - b)

  // Determine which round the streaming message belongs to
  const streamingRound = streamingMessage?.round ?? null

  return (
    <div className="max-w-2xl space-y-10">
      {sortedRounds.map(([round, roundMessages]) => {
        const roundMeta = ROUND_LABELS[round] || { label: `Round ${round}`, sub: '' }
        const isCurrentRound = round === streamingRound
        return (
          <div key={round}>
            {/* Round header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono font-bold text-violet-400 uppercase tracking-widest">
                  {roundMeta.label}
                </span>
                <span className="text-[9px] text-zinc-700 font-mono">— {roundMeta.sub}</span>
              </div>
              <div className="h-px flex-1 bg-white/5" />
            </div>

            {/* Messages */}
            <div>
              {roundMessages.map((message, i) => {
                const agent = agents.find((a) => a.id === message.agentId)
                const isLatest =
                  round === Math.max(...Array.from(rounds.keys())) &&
                  i === roundMessages.length - 1 &&
                  !streamingMessage
                return (
                  <MessageRow
                    key={message.id}
                    message={message}
                    agent={agent}
                    isLatest={isLatest}
                  />
                )
              })}

              {/* Streaming message rendered inside its round */}
              {isCurrentRound && streamingMessage && (
                <MessageRow
                  key={streamingMessage.id}
                  message={streamingMessage}
                  agent={agents.find((a) => a.id === streamingMessage.agentId)}
                  isLatest={true}
                  isStreaming={true}
                />
              )}
            </div>
          </div>
        )
      })}

      {/* Streaming message for a new round not yet in `rounds` */}
      {streamingMessage && !rounds.has(streamingMessage.round) && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono font-bold text-violet-400 uppercase tracking-widest">
                {ROUND_LABELS[streamingMessage.round]?.label || `Round ${streamingMessage.round}`}
              </span>
              <span className="text-[9px] text-zinc-700 font-mono">
                — {ROUND_LABELS[streamingMessage.round]?.sub || ''}
              </span>
            </div>
            <div className="h-px flex-1 bg-white/5" />
          </div>
          <MessageRow
            key={streamingMessage.id}
            message={streamingMessage}
            agent={agents.find((a) => a.id === streamingMessage.agentId)}
            isLatest={true}
            isStreaming={true}
          />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
