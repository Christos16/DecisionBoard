'use client'

import { use, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Brain, ArrowRight, Share2, ChevronLeft } from 'lucide-react'
import type { Agent, SimulationMessage, Report } from '@/lib/types'
import { ReportView } from '@/components/ReportView'
import { MessageFeed } from '@/components/MessageFeed'
import { cn } from '@/lib/utils'

interface ReportData {
  id: string
  topic: string
  question: string
  agents: Agent[]
  messages: SimulationMessage[]
  report: Report
  createdAt: number
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function SharedReportPage({ params }: PageProps) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const shareToken = searchParams.get('token')
  const [data, setData] = useState<ReportData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'report' | 'debate'>('report')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function fetchReport() {
      if (!shareToken) {
        setError('Missing share token')
        setLoading(false)
        return
      }

      try {
        const res = await fetch(`/api/report/${id}?token=${encodeURIComponent(shareToken)}`)
        if (!res.ok) {
          const body = await res.json()
          setError(body.error || 'Failed to load report')
          return
        }
        const json = await res.json()
        setData(json)
      } catch {
        setError('Failed to connect')
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [id, shareToken])

  function handleCopyLink() {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="text-center">
          <div
            className="w-10 h-10 rounded-full border-2 border-t-violet-500 border-white/8 animate-spin mb-5 mx-auto"
            style={{ borderTopColor: '#8b5cf6' }}
          />
          <p className="text-sm text-zinc-600">Loading report...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="text-center max-w-sm">
          <div className="w-10 h-10 rounded-full bg-zinc-900 border border-white/8 flex items-center justify-center mx-auto mb-4">
            <Brain className="w-4 h-4 text-zinc-600" />
          </div>
          <h2 className="text-base font-semibold text-white mb-2">Report not available</h2>
          <p className="text-zinc-500 text-sm mb-4">
            {error || 'This report could not be loaded. Make sure you opened it with the full private share URL.'}
          </p>
          <Link href="/simulate" className="text-violet-400 hover:text-violet-300 text-sm transition-colors inline-flex items-center gap-1">
            Run your own review <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    )
  }

  const formattedDate = new Date(data.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#09090b]">
      <div className="pointer-events-none absolute inset-x-0 top-14 h-64 bg-gradient-to-b from-violet-950/10 to-transparent" />

      <div className="relative max-w-3xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="flex items-center gap-1 text-zinc-600 hover:text-zinc-300 text-sm transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            DecisionBoard
          </Link>
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-white/8 bg-white/4 text-zinc-400 hover:text-white hover:bg-white/8 text-xs font-medium transition-all"
          >
            <Share2 className="w-3 h-3" />
            {copied ? 'Copied!' : 'Share'}
          </button>
        </div>

        {/* Topic header */}
        <div className="mb-8">
          <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-violet-400 mb-2">Decision memo</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
            {data.topic}
          </h1>
          {data.question && data.question !== data.topic && (
            <p className="text-zinc-400 text-sm mb-2">{data.question}</p>
          )}
          <p className="text-[10px] text-zinc-700 font-mono">
            {data.agents.length} reviewers · 3 rounds · {formattedDate}
          </p>
        </div>

        {/* Advisor chips */}
        <div className="flex flex-wrap gap-2 mb-8">
          {data.agents.map((agent) => (
            <div
              key={agent.id}
              className="flex items-center gap-1.5 rounded-full border border-white/8 bg-white/4 px-2.5 py-1 text-[10px] text-zinc-400"
            >
              <span className="text-xs">{agent.avatar}</span>
              <span className="font-medium">{agent.name}</span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="border-b border-white/6 mb-6">
          <div className="flex gap-0">
            {(['report', 'debate'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'relative h-10 px-4 text-xs font-medium capitalize transition-colors border-b-2',
                  activeTab === tab
                    ? 'text-white border-violet-500'
                    : 'text-zinc-500 hover:text-zinc-300 border-transparent'
                )}
              >
                {tab}
                {tab === 'debate' && (
                  <span className="ml-2 text-[9px] text-zinc-700 font-mono">{data.messages.length}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {activeTab === 'report' ? (
          <ReportView report={data.report} agents={data.agents} />
        ) : (
          <MessageFeed messages={data.messages} agents={data.agents} />
        )}

        {/* CTA */}
        <div className="mt-12 rounded-xl border border-violet-500/15 bg-violet-950/8 p-6 text-center">
          <p className="text-white font-semibold mb-2">Have a decision to pressure-test?</p>
          <p className="text-zinc-500 text-sm mb-4">Run your own structured review and turn it into a memo.</p>
          <Link
            href="/simulate"
            className="inline-flex items-center justify-center gap-2 h-10 px-6 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium text-sm transition-colors shadow-violet-glow"
          >
            Run a Decision Review
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-[10px] text-zinc-700 font-mono">
            Generated by <Link href="/" className="text-violet-500 hover:text-violet-400 transition-colors">DecisionBoard</Link> — structured AI decision review
          </p>
        </div>
      </div>
    </div>
  )
}
