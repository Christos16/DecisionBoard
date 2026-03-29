'use client'

import type { Report, Agent } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ReportViewProps {
  report: Report
  agents: Agent[]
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

function ConfidenceArc({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 40
  const offset = circumference - (score / 100) * circumference
  const color = score >= 70 ? '#4ade80' : score >= 40 ? '#fbbf24' : '#f87171'
  const label = score >= 70 ? 'High' : score >= 40 ? 'Moderate' : 'Low'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black" style={{ color }}>{score}</span>
          <span className="text-[9px] text-zinc-600 font-mono">/ 100</span>
        </div>
      </div>
      <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: `${color}99` }}>
        {label} confidence
      </span>
    </div>
  )
}

function Section({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('rounded-xl border border-white/6 bg-white/[0.02] p-6', className)}>{children}</div>
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600 mb-3">{children}</p>
}

function BulletList({ items }: { items: string[] }) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-3">
          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-violet-400 flex-shrink-0" />
          <p className="text-sm text-zinc-300 leading-relaxed">{item}</p>
        </div>
      ))}
    </div>
  )
}

export function ReportView({ report, agents }: ReportViewProps) {
  return (
    <div className="max-w-3xl space-y-4">
      <div className="mb-6">
        <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-violet-400 mb-1">Decision memo</p>
        <h2 className="text-2xl font-bold tracking-tight text-white">Recommended path</h2>
        <p className="text-zinc-600 text-sm mt-1">{agents.length} reviewers · 3 rounds · synthesized memo</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Section className="sm:col-span-2">
          <SectionLabel>Executive summary</SectionLabel>
          <p className="text-zinc-200 text-sm leading-relaxed">{report.summary}</p>
        </Section>
        <Section className="flex items-center justify-center">
          <ConfidenceArc score={report.confidenceScore} />
        </Section>
      </div>

      <div className="rounded-xl border border-violet-500/15 bg-violet-950/8 p-6">
        <SectionLabel>Recommendation</SectionLabel>
        <p className="text-white text-base font-medium leading-relaxed">{report.recommendation || report.prediction}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border p-5" style={{ borderColor: '#4ade8018', backgroundColor: '#052e1608' }}>
          <SectionLabel>Consensus</SectionLabel>
          <p className="text-zinc-300 text-sm leading-relaxed">{report.consensus}</p>
        </div>
        <div className="rounded-xl border p-5" style={{ borderColor: '#fbbf2418', backgroundColor: '#451a0308' }}>
          <SectionLabel>Dissent</SectionLabel>
          <p className="text-zinc-300 text-sm leading-relaxed">{report.dissent}</p>
        </div>
      </div>

      <Section>
        <SectionLabel>Key insights</SectionLabel>
        <BulletList items={report.keyInsights} />
      </Section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Section>
          <SectionLabel>Critical risks</SectionLabel>
          <BulletList items={report.keyRisks} />
        </Section>
        <Section>
          <SectionLabel>Missing data</SectionLabel>
          <BulletList items={report.missingData} />
        </Section>
      </div>

      <Section>
        <SectionLabel>Next steps</SectionLabel>
        <BulletList items={report.nextSteps} />
      </Section>

      <Section>
        <SectionLabel>Reviewer positions</SectionLabel>
        <div className="divide-y divide-white/5">
          {report.agentSummaries.map((summary) => {
            const agent = agents.find((a) => a.id === summary.agentId)
            const accent = ROLE_ACCENT[agent?.role || ''] || '#a1a1aa'
            return (
              <div key={summary.agentId} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5"
                  style={{ backgroundColor: `${accent}10`, border: `1px solid ${accent}20` }}
                >
                  {agent?.avatar || '?'}
                </div>
                <div>
                  <span className="text-xs font-semibold" style={{ color: accent }}>
                    {summary.agentName || agent?.name}
                  </span>
                  <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">{summary.position}</p>
                </div>
              </div>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
