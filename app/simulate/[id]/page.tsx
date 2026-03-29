'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ChevronLeft, CheckCircle, AlertCircle, Loader2, PlusCircle, Share2 } from 'lucide-react'
import { useSimulation } from '@/hooks/useSimulation'
import { AgentCard } from '@/components/AgentCard'
import { MessageFeed } from '@/components/MessageFeed'
import { ReportView } from '@/components/ReportView'
import { cn } from '@/lib/utils'

interface PageProps {
  params: Promise<{ id: string }>
}

function RoundPip({ n, current, total }: { n: number; current: number; total: number }) {
  const done = n < current
  const active = n === current
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={cn(
          'w-1.5 h-1.5 rounded-full transition-all duration-300',
          done ? 'bg-emerald-500' : active ? 'bg-violet-400 animate-live' : 'bg-white/10'
        )}
      />
      {n < total && <div className={cn('w-4 h-px', done ? 'bg-emerald-500/40' : 'bg-white/8')} />}
    </div>
  )
}

export default function SimulationPage({ params }: PageProps) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const shareToken = searchParams.get('token')
  const { status, progress, agents, messages, streamingMessage, report, error } = useSimulation(
    id,
    shareToken
  )

  const lastMessage = messages[messages.length - 1]
  const activeAgentId = status === 'running' ? (streamingMessage?.agentId ?? lastMessage?.agentId) : undefined
  const roundCount = messages.length > 0 ? Math.max(...messages.map((m) => m.round)) : 0
  const [activeTab, setActiveTab] = useState<'debate' | 'report'>('debate')
  const [copied, setCopied] = useState(false)

  function handleShareReport() {
    if (!shareToken) return
    const shareUrl = `${window.location.origin}/report/${id}?token=${encodeURIComponent(shareToken)}`
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] bg-[#09090b] flex flex-col overflow-hidden">
      {/* Sub-header */}
      <header className="flex-shrink-0 border-b border-white/6 bg-[#09090b] z-10">
        <div className="max-w-[1440px] mx-auto px-4 h-11 flex items-center gap-3">
          {/* Back */}
          <Link
            href="/simulate"
            className="flex items-center gap-1 text-zinc-600 hover:text-zinc-300 text-xs transition-colors flex-shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <PlusCircle className="w-3 h-3" />
            <span className="hidden sm:inline">New review</span>
          </Link>

          <div className="w-px h-4 bg-white/8 flex-shrink-0" />

          {/* Sim ID */}
          <span className="text-[10px] text-zinc-700 font-mono flex-shrink-0">#{id.slice(0, 8)}</span>

          {/* Round pips */}
          {roundCount > 0 && (
            <>
              <div className="w-px h-4 bg-white/8 flex-shrink-0" />
              <div className="flex items-center gap-0">
                {[1, 2, 3].map((n) => (
                  <RoundPip key={n} n={n} current={roundCount} total={3} />
                ))}
              </div>
            </>
          )}

          {/* Status */}
          <div className="ml-auto flex items-center gap-2">
          {status === 'running' && (
            <>
                <Loader2 className="w-3 h-3 text-violet-400 animate-spin" />
                <div className="w-24 h-1 rounded-full bg-white/8 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-[10px] text-zinc-600 font-mono">{progress}%</span>
              </>
            )}
            {status === 'completed' && (
              <>
                <button
                  onClick={handleShareReport}
                  disabled={!shareToken}
                  className="flex items-center gap-1 h-6 px-2.5 rounded border border-white/8 bg-white/4 hover:bg-white/8 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-400 hover:text-white text-[10px] font-medium transition-all"
                >
                  <Share2 className="w-2.5 h-2.5" />
                  {copied ? 'Copied!' : 'Share'}
                </button>
                <CheckCircle className="w-3 h-3 text-emerald-400" />
                <span className="text-[10px] text-emerald-400 font-medium">Complete</span>
              </>
            )}
            {status === 'error' && (
              <>
                <AlertCircle className="w-3 h-3 text-red-400" />
                <span className="text-[10px] text-red-400">Error</span>
              </>
            )}
            {status === 'pending' && (
              <span className="text-[10px] text-zinc-600 font-mono">Assembling your review panel...</span>
            )}
          </div>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex-1 flex min-h-0 max-w-[1440px] w-full mx-auto">

        {/* Agents sidebar */}
        <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 border-r border-white/6 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-zinc-600 uppercase tracking-widest font-mono font-medium">
                Review panel
              </span>
              {agents.length > 0 && (
                <span className="text-[9px] text-zinc-700 font-mono">{agents.length}</span>
              )}
            </div>

            {agents.length === 0 ? (
              <div className="space-y-2">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="rounded-lg border border-white/6 bg-white/[0.02] p-3 animate-pulse">
                    <div className="flex gap-2.5 items-center">
                      <div className="w-8 h-8 rounded-full bg-white/6" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-2.5 bg-white/6 rounded w-3/4" />
                        <div className="h-2 bg-white/4 rounded w-1/2" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5">
                {agents.map((agent) => (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    messages={messages}
                    isActive={agent.id === activeAgentId}
                  />
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 flex flex-col min-h-0">
          {!shareToken ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="w-10 h-10 rounded-full bg-red-500/8 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                </div>
                <h2 className="text-base font-semibold text-white mb-2">Missing access token</h2>
                <p className="text-zinc-500 text-sm mb-4">
                  Open reviews with the full URL so the live discussion and memo stay private.
                </p>
                <Link href="/simulate" className="text-violet-400 hover:text-violet-300 text-sm transition-colors">
                  Start a new review →
                </Link>
              </div>
            </div>
          ) : status === 'error' && error ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="w-10 h-10 rounded-full bg-red-500/8 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                </div>
                <h2 className="text-base font-semibold text-white mb-2">Review failed</h2>
                <p className="text-zinc-500 text-sm mb-4">{error}</p>
                <Link href="/simulate" className="text-violet-400 hover:text-violet-300 text-sm transition-colors">
                  Start a new review →
                </Link>
              </div>
            </div>

          ) : status === 'completed' && report ? (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Tabs */}
              <div className="border-b border-white/6 flex-shrink-0">
                <div className="flex px-6 gap-0">
                  {(['debate', 'report'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        'relative h-11 px-4 text-xs font-medium capitalize transition-colors border-b-2',
                        activeTab === tab
                          ? 'text-white border-violet-500'
                          : 'text-zinc-500 hover:text-zinc-300 border-transparent'
                      )}
                    >
                      {tab}
                      {tab === 'debate' && (
                        <span className="ml-2 text-[9px] text-zinc-700 font-mono">{messages.length}</span>
                      )}
                      {tab === 'report' && (
                        <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {activeTab === 'debate'
                  ? <MessageFeed messages={messages} agents={agents} streamingMessage={streamingMessage} />
                  : <ReportView report={report} agents={agents} />}
              </div>
            </div>

          ) : (
            <div className="flex-1 overflow-y-auto p-6">
              <MessageFeed messages={messages} agents={agents} streamingMessage={streamingMessage} />
            </div>
          )}
        </main>

        {/* Mobile agents bar */}
        {agents.length > 0 && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 border-t border-white/6 glass py-2 px-4">
            <div className="flex gap-2 overflow-x-auto">
              {agents.map((agent) => (
                <div
                  key={agent.id}
                  className={cn(
                    'flex-shrink-0 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] transition-all',
                    agent.id === activeAgentId
                      ? 'border-violet-500/40 bg-violet-950/30 text-violet-300'
                      : 'border-white/6 bg-white/4 text-zinc-500'
                  )}
                >
                  <span className="text-xs">{agent.avatar}</span>
                  <span className="font-medium">{agent.name.split(' ')[0]}</span>
                  {agent.id === activeAgentId && (
                    <div className="w-1 h-1 rounded-full bg-violet-400 animate-live" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
