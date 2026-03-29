'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const EXAMPLE_DECISION = 'Should we move from per-seat pricing to a hybrid pricing model?'

const EXAMPLE_REVIEWERS = [
  { name: 'Dr. Sarah Chen', role: 'optimist', avatar: '🌟', color: '#4ade80' },
  { name: 'Marcus Webb', role: 'skeptic', avatar: '🤨', color: '#fbbf24' },
  { name: 'Priya Patel', role: 'expert', avatar: '🎓', color: '#60a5fa' },
  { name: 'James Okafor', role: 'devil_advocate', avatar: '😈', color: '#f87171' },
  { name: 'Elena Voss', role: 'pragmatist', avatar: '⚙️', color: '#a1a1aa' },
  { name: 'Kai Tanaka', role: 'risk_analyst', avatar: '⚠️', color: '#fb923c' },
]

const ROLE_LABELS: Record<string, string> = {
  optimist: 'Growth Lens',
  skeptic: 'Skeptic',
  expert: 'Domain Expert',
  devil_advocate: "Counter-position",
  pragmatist: 'Operator',
  risk_analyst: 'Risk Analyst',
}

const EXAMPLE_DEBATE_HIGHLIGHTS = [
  { agent: EXAMPLE_REVIEWERS[0], round: 1, content: 'Hybrid pricing gives us a credible upside path without forcing an all-at-once packaging reset. It is the cleanest way to capture expansion revenue while still keeping the sales motion legible.' },
  { agent: EXAMPLE_REVIEWERS[1], round: 1, content: 'The risk is not whether hybrid sounds balanced. The risk is whether we create billing complexity, confuse procurement, and lose forecast confidence right when we need predictable quarters.' },
  { agent: EXAMPLE_REVIEWERS[4], round: 2, content: 'We can reduce that risk by constraining the rollout. Keep per-seat as the base, add one metered dimension only, and run it with a narrow customer cohort before any broad packaging change.' },
  { agent: EXAMPLE_REVIEWERS[5], round: 2, content: 'The transition window is the real hazard. If we ship a hybrid model without instrumentation, we will not know whether churn came from pricing, product usage, or onboarding friction.' },
  { agent: EXAMPLE_REVIEWERS[2], round: 3, content: 'The evidence-based recommendation is a measured hybrid rollout. It preserves comparability against the current model, gives us data on expansion behavior, and keeps reversal costs manageable.' },
]

const EXAMPLE_MEMO = {
  summary: 'The panel agreed that pure per-seat pricing undercaptures value, but also warned that a full switch to usage-based pricing would introduce too much forecasting and adoption risk. The strongest path was a constrained hybrid rollout tied to measurable usage data.',
  recommendation: 'Launch a hybrid pricing model for a narrow segment first. Keep per-seat pricing as the base, add one usage-based overage dimension, and review retention, expansion, and billing friction before expanding the rollout.',
  keyRisks: [
    'Billing complexity could damage trust if the usage metric is not intuitive.',
    'Revenue forecasting may get noisier during the transition period.',
    'A broad rollout without instrumentation would make learning too slow and too ambiguous.',
  ],
  nextSteps: [
    'Pick one metered dimension customers already understand.',
    'Pilot the hybrid model with a constrained cohort for one or two quarters.',
    'Instrument retention, expansion, billing disputes, and sales-cycle impact before scaling.',
  ],
  confidenceScore: 62,
}

function ConfidenceArc({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 40
  const offset = circumference - (score / 100) * circumference
  const color = score >= 70 ? '#4ade80' : score >= 40 ? '#fbbf24' : '#f87171'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 100 100">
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
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black" style={{ color }}>{score}</span>
          <span className="text-[8px] text-zinc-600 font-mono">/ 100</span>
        </div>
      </div>
      <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-600">confidence</span>
    </div>
  )
}

export function ExampleShowcase() {
  const [tab, setTab] = useState<'debate' | 'memo'>('memo')

  return (
    <div className="rounded-2xl border border-blue-500/8 bg-[#091121]/80 overflow-hidden shadow-[0_0_0_1px_rgba(99,144,255,0.05)]">
      <div className="border-b border-white/6 px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-violet-400 mb-2">Decision brief</p>
          <h3 className="text-lg font-semibold text-white mb-1">{EXAMPLE_DECISION}</h3>
          <p className="text-xs text-zinc-500">Review type: Pricing Review · 6 reviewers · 3 rounds</p>
        </div>

        <div className="flex rounded-lg border border-white/6 bg-white/[0.03] p-1 self-start">
          {(['memo', 'debate'] as const).map((value) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors',
                tab === value ? 'bg-violet-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
              )}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] min-h-[540px]">
        <div className="border-r border-white/6 p-4 space-y-2 bg-black/10">
          <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600 mb-3">Review panel</p>
          {EXAMPLE_REVIEWERS.map((agent) => (
            <div key={agent.name} className="rounded-lg border border-white/[0.05] bg-white/[0.02] p-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-base"
                  style={{ backgroundColor: `${agent.color}12`, border: `1px solid ${agent.color}25` }}
                >
                  {agent.avatar}
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-200">{agent.name}</p>
                  <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: `${agent.color}cc` }}>
                    {ROLE_LABELS[agent.role] || agent.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="max-h-[540px] overflow-y-auto">
          {tab === 'debate' ? (
            <div className="p-6 space-y-1">
              {EXAMPLE_DEBATE_HIGHLIGHTS.map((msg, i) => {
                const prevRound = i > 0 ? EXAMPLE_DEBATE_HIGHLIGHTS[i - 1].round : 0
                const showRoundHeader = msg.round !== prevRound
                return (
                  <div key={i}>
                    {showRoundHeader && (
                      <div className="flex items-center gap-3 mb-5 mt-3 first:mt-0">
                        <span className="text-[9px] font-mono font-bold text-violet-400 uppercase tracking-widest">
                          Round {msg.round}
                        </span>
                        <span className="text-[9px] text-zinc-700 font-mono">
                          — {msg.round === 1 ? 'Initial positions' : msg.round === 2 ? 'Pressure test' : 'Final positions'}
                        </span>
                        <div className="h-px flex-1 bg-white/5" />
                      </div>
                    )}
                    <div className="flex gap-3 pb-5">
                      <div className="flex flex-col items-center flex-shrink-0 pt-0.5">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                          style={{ backgroundColor: `${msg.agent.color}10`, border: `1px solid ${msg.agent.color}20` }}
                        >
                          {msg.agent.avatar}
                        </div>
                        <div className="flex-1 w-px bg-white/5 mt-2 min-h-[8px]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 mb-1.5">
                          <span className="text-sm font-semibold" style={{ color: msg.agent.color }}>
                            {msg.agent.name}
                          </span>
                          <span className="text-[9px] font-mono uppercase tracking-wider" style={{ color: `${msg.agent.color}70` }}>
                            {ROLE_LABELS[msg.agent.role] || msg.agent.role}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-300 leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-3 rounded-xl border border-violet-500/15 bg-violet-950/8 p-5">
                  <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600 mb-2">Recommendation</p>
                  <p className="text-white text-sm font-medium leading-relaxed">{EXAMPLE_MEMO.recommendation}</p>
                </div>
                <div className="rounded-xl border border-white/6 bg-white/[0.02] flex items-center justify-center p-4">
                  <ConfidenceArc score={EXAMPLE_MEMO.confidenceScore} />
                </div>
              </div>

              <div className="rounded-xl border border-white/6 bg-white/[0.02] p-5">
                <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600 mb-3">Summary</p>
                <p className="text-sm text-zinc-300 leading-relaxed">{EXAMPLE_MEMO.summary}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/6 bg-white/[0.02] p-5">
                  <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600 mb-3">Critical risks</p>
                  <div className="space-y-2.5">
                    {EXAMPLE_MEMO.keyRisks.map((item, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                        <p className="text-xs text-zinc-300 leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/6 bg-white/[0.02] p-5">
                  <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600 mb-3">Next steps</p>
                  <div className="space-y-2.5">
                    {EXAMPLE_MEMO.nextSteps.map((item, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                        <p className="text-xs text-zinc-300 leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
