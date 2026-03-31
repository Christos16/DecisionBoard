'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ArrowRight, Loader2, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

const REVIEW_TYPES = [
  {
    label: 'Build vs Buy — Payments',
    decision: 'Should we build our own payment infrastructure or stay on Stripe and absorb the 2.9% fee as we scale?',
    options: '1. Stay on Stripe and negotiate volume pricing\n2. Build in-house payment processing on Adyen + own tokenization\n3. Hybrid — Stripe for subscriptions, in-house for marketplace payouts',
    constraints: '2 backend engineers available for this project. PCI-DSS compliance required if we handle card data directly. Currently processing $380K/month with 2.9% + 30c per transaction.',
    successCriteria: 'Reduce payment processing cost below 1.5% within 12 months without increasing engineering headcount beyond 1 additional FTE. Zero payment downtime during migration.',
  },
  {
    label: 'Product Bet',
    decision: 'Should we prioritize an AI workspace for power users or double down on core collaboration?',
    options: '1. AI workspace\n2. Core collaboration improvements\n3. Split roadmap across both',
    constraints: 'Team of 6 engineers. Need measurable impact within one quarter.',
    successCriteria: 'Improve retention and expansion potential while protecting delivery quality.',
  },
  {
    label: 'Hiring Decision',
    decision: 'Should we hire a senior seller now or invest in product-led growth first?',
    options: '1. Hire AE now\n2. Focus on PLG\n3. Contract GTM support first',
    constraints: 'Burn must stay under control. Founder time is limited.',
    successCriteria: 'Increase pipeline and revenue with the best 12-month ROI.',
  },
]

const EXAMPLE_MAP: Record<string, number> = {
  payments: 0,
  product: 1,
  hiring: 2,
}

export function SimulationForm({ hasApiKey }: { hasApiKey: boolean }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [decision, setDecision] = useState('')
  const [options, setOptions] = useState('')
  const [constraints, setConstraints] = useState('')
  const [successCriteria, setSuccessCriteria] = useState('')
  const [contextNotes, setContextNotes] = useState('')
  const [reviewType, setReviewType] = useState('General Decision Review')
  const [agentCount, setAgentCount] = useState<number[]>([6])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const example = searchParams.get('example')
    if (example && example in EXAMPLE_MAP) {
      applyExample(REVIEW_TYPES[EXAMPLE_MAP[example]])
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!decision.trim()) return
    setLoading(true)
    setError(null)

    const trimmedDecision = decision.trim()
    const trimmedOptions = options.trim()
    const trimmedConstraints = constraints.trim()
    const trimmedSuccess = successCriteria.trim()
    const trimmedNotes = contextNotes.trim()

    const question = `What path should we take for this ${reviewType.toLowerCase()}?`
    const contextSections = [
      `Review type: ${reviewType}`,
      trimmedOptions ? `Options under review:\n${trimmedOptions}` : '',
      trimmedConstraints ? `Constraints:\n${trimmedConstraints}` : '',
      trimmedSuccess ? `Success criteria:\n${trimmedSuccess}` : '',
      trimmedNotes ? `Additional context:\n${trimmedNotes}` : '',
    ].filter(Boolean)

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: trimmedDecision,
          context: contextSections.join('\n\n'),
          question,
          agentCount: agentCount[0],
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || data.error || 'Failed to start decision review')
        setLoading(false)
        return
      }

      router.push(`/simulate/${data.id}?token=${encodeURIComponent(data.shareToken)}`)
    } catch {
      setError('Failed to connect. Please try again.')
      setLoading(false)
    }
  }

  function applyExample(example: (typeof REVIEW_TYPES)[0]) {
    setReviewType(example.label)
    setDecision(example.decision)
    setOptions(example.options)
    setConstraints(example.constraints)
    setSuccessCriteria(example.successCriteria)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div>
        <div className="flex items-center gap-1.5 mb-2.5">
          <Sparkles className="w-3 h-3 text-zinc-600" />
          <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-mono">Decision templates</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {REVIEW_TYPES.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => applyExample(example)}
              className="text-xs px-3 py-1.5 rounded-full border border-white/8 bg-white/4 text-zinc-400 hover:border-violet-500/30 hover:text-violet-300 hover:bg-violet-950/15 transition-all"
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reviewType" className="text-zinc-300 text-xs font-medium uppercase tracking-wide">
          Review type
        </Label>
        <Input
          id="reviewType"
          value={reviewType}
          onChange={(e) => setReviewType(e.target.value)}
          placeholder="e.g. Pricing Review"
          className="h-11 bg-white/4 border-white/8 text-white placeholder:text-zinc-700 focus:border-violet-500/50 focus:ring-0 focus:bg-white/6 transition-all"
          maxLength={80}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="decision" className="text-zinc-300 text-xs font-medium uppercase tracking-wide">
          Decision statement <span className="text-violet-400">*</span>
        </Label>
        <Input
          id="decision"
          value={decision}
          onChange={(e) => setDecision(e.target.value)}
          placeholder="e.g. Should we move from per-seat pricing to a hybrid pricing model?"
          className="h-11 bg-white/4 border-white/8 text-white placeholder:text-zinc-700 focus:border-violet-500/50 focus:ring-0 focus:bg-white/6 transition-all"
          required
          minLength={3}
          maxLength={300}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="options" className="text-zinc-300 text-xs font-medium uppercase tracking-wide">
          Options under review
        </Label>
        <Textarea
          id="options"
          value={options}
          onChange={(e) => setOptions(e.target.value)}
          placeholder={'List the realistic paths.\n1. Keep current approach\n2. Launch hybrid model\n3. Full switch'}
          className="bg-white/4 border-white/8 text-white placeholder:text-zinc-700 focus:border-violet-500/50 focus:ring-0 focus:bg-white/6 min-h-[88px] resize-none transition-all"
          maxLength={700}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="constraints" className="text-zinc-300 text-xs font-medium uppercase tracking-wide">
            Constraints
          </Label>
          <Textarea
            id="constraints"
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            placeholder="Budget, team size, time horizon, risk tolerance..."
            className="bg-white/4 border-white/8 text-white placeholder:text-zinc-700 focus:border-violet-500/50 focus:ring-0 focus:bg-white/6 min-h-[110px] resize-none transition-all"
            maxLength={600}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="successCriteria" className="text-zinc-300 text-xs font-medium uppercase tracking-wide">
            Success criteria
          </Label>
          <Textarea
            id="successCriteria"
            value={successCriteria}
            onChange={(e) => setSuccessCriteria(e.target.value)}
            placeholder="What outcome would make this the right choice?"
            className="bg-white/4 border-white/8 text-white placeholder:text-zinc-700 focus:border-violet-500/50 focus:ring-0 focus:bg-white/6 min-h-[110px] resize-none transition-all"
            maxLength={600}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contextNotes" className="text-zinc-300 text-xs font-medium uppercase tracking-wide">
          Supporting notes
          <span className="text-zinc-700 text-[10px] normal-case tracking-normal ml-2">optional</span>
        </Label>
        <Textarea
          id="contextNotes"
          value={contextNotes}
          onChange={(e) => setContextNotes(e.target.value)}
          placeholder="Paste any supporting context, assumptions, metrics, or internal notes the panel should use."
          className="bg-white/4 border-white/8 text-white placeholder:text-zinc-700 focus:border-violet-500/50 focus:ring-0 focus:bg-white/6 min-h-[110px] resize-none transition-all"
          maxLength={2000}
        />
        {contextNotes.length > 1800 && (
          <p className="text-[10px] text-amber-500 font-mono">{2000 - contextNotes.length} chars remaining</p>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-zinc-300 text-xs font-medium uppercase tracking-wide">
            Reviewer count
          </Label>
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-black text-white tabular-nums">{agentCount[0]}</span>
            <span className="text-xs text-zinc-600">reviewers</span>
          </div>
        </div>
        <Slider
          value={agentCount}
          onValueChange={(val) => {
            if (Array.isArray(val)) setAgentCount(val as number[])
            else if (typeof val === 'number') setAgentCount([val])
          }}
          min={5}
          max={10}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-[10px] text-zinc-700 font-mono">
          <span>5 — focused</span>
          <span>10 — more tension</span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-950/10 p-3">
          <p className="text-red-400 text-xs">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={loading || !decision.trim() || !hasApiKey}
        className={cn(
          'w-full h-11 text-sm font-semibold transition-all duration-200 rounded-lg',
          hasApiKey && decision.trim()
            ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-violet-glow'
            : 'bg-white/6 text-zinc-600 cursor-not-allowed border border-white/6'
        )}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Running review…
          </>
        ) : !hasApiKey ? (
          'API Key Required'
        ) : (
          <>
            Run Decision Review
            <ArrowRight className="w-4 h-4 ml-2" />
          </>
        )}
      </Button>

      {!hasApiKey && (
        <p className="text-center text-xs text-zinc-700">
          Add{' '}
          <code className="text-zinc-500 bg-white/6 px-1.5 py-0.5 rounded font-mono text-[10px]">ANTHROPIC_API_KEY</code>
          {' '}or{' '}
          <code className="text-zinc-500 bg-white/6 px-1.5 py-0.5 rounded font-mono text-[10px]">OPENAI_API_KEY</code>
          {' '}to{' '}
          <code className="text-zinc-500 bg-white/6 px-1.5 py-0.5 rounded font-mono text-[10px]">.env.local</code>
        </p>
      )}
    </form>
  )
}
