import Link from 'next/link'
import { ArrowRight, Github, Cpu, ShieldCheck, FileText, GitBranch } from 'lucide-react'
import { GlobeViz } from '@/components/GlobeViz'
import { ExampleShowcase } from '@/components/ExampleShowcase'
import { ScrollReveal } from '@/components/ScrollReveal'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080e1a]">
      <section className="relative overflow-hidden min-h-[calc(100vh-3.5rem)]">
        <div className="absolute inset-0 grid-bg grid-bg-fade pointer-events-none" />
        <div className="absolute inset-0 aurora pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 pt-12 pb-8">
          <div className="grid lg:grid-cols-2 gap-8 items-center min-h-[calc(100vh-8rem)]">
            <div className="flex flex-col justify-center">
              <div className="animate-hero-1 inline-flex items-center gap-2 rounded-full border border-blue-500/15 bg-blue-500/5 px-3.5 py-1.5 text-xs text-blue-300/70 mb-8 w-fit font-mono">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-live" />
                Local-first decision review · Open source
              </div>

              <h1 className="text-5xl sm:text-6xl xl:text-7xl font-black tracking-tighter leading-[0.9] mb-6">
                <span className="animate-hero-2 block text-gradient-white">Turn messy</span>
                <span className="animate-hero-3 block text-gradient-violet">decisions into memos.</span>
              </h1>

              <p className="animate-hero-4 text-slate-400 text-lg leading-relaxed mb-8 max-w-xl">
                DecisionBoard is a structured AI decision review system. Define the decision, list the options, set the constraints, and let a panel of reviewers stress-test the path before you commit.
              </p>

              <div className="animate-hero-5 flex flex-col sm:flex-row gap-3 mb-10">
                <Link href="/simulate" className="group inline-flex items-center justify-center gap-2 h-12 px-7 rounded-lg btn-shimmer text-white font-semibold text-sm shadow-violet-glow">
                  Run a Decision Review
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a
                  href="https://github.com/Christos16/DecisionBoard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-lg border border-blue-500/15 bg-blue-500/5 hover:bg-blue-500/10 hover:border-blue-500/25 text-slate-300 hover:text-white font-medium text-sm transition-all"
                >
                  <Github className="w-4 h-4" />
                  View on GitHub
                </a>
              </div>

              <div className="animate-hero-6 flex flex-wrap items-center gap-3 mb-6">
                <div className="flex items-center gap-1.5 rounded border border-violet-500/15 bg-violet-500/5 px-2.5 py-1 text-[10px] text-violet-400/70 font-mono">
                  <Cpu className="w-3 h-3" /> Anthropic Claude
                </div>
                <div className="flex items-center gap-1.5 rounded border border-blue-500/15 bg-blue-500/5 px-2.5 py-1 text-[10px] text-blue-400/70 font-mono">
                  <Cpu className="w-3 h-3" /> OpenAI GPT-4o
                </div>
              </div>

              <div className="animate-hero-6 flex flex-wrap gap-4 text-xs text-slate-700">
                <span>MIT licensed</span><span>·</span>
                <span>BYO API key</span><span>·</span>
                <span>Private share links</span>
              </div>
            </div>

            <div className="animate-globe flex items-center justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-violet-600/6 blur-[80px] scale-110 pointer-events-none" />
                <GlobeViz />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 border-t border-blue-500/8">
        <div className="max-w-5xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-[11px] text-violet-400 uppercase tracking-[0.2em] font-mono mb-3">Workflow</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Built for real decisions</h2>
            </div>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                n: '01',
                color: '#a78bfa',
                title: 'Write a decision brief',
                body: 'State the decision, the realistic options, the constraints, and the success criteria instead of throwing a vague prompt into a chatbot.',
              },
              {
                n: '02',
                color: '#60a5fa',
                title: 'Run a structured review',
                body: 'A panel of reviewers debates across three rounds so the decision gets challenge, synthesis, and tension from multiple perspectives.',
              },
              {
                n: '03',
                color: '#4ade80',
                title: 'Ship a memo, not a transcript',
                body: 'Get a recommendation, key risks, missing data, and next steps in a format that is easier to share with a team.',
              },
            ].map((step, i) => (
              <ScrollReveal key={step.n} delay={i * 120}>
                <div className="card-hover rounded-xl border border-blue-500/8 bg-blue-500/[0.03] p-6">
                  <div className="text-[10px] font-mono font-bold tracking-widest mb-4" style={{ color: step.color }}>{step.n}</div>
                  <div className="w-1 h-8 rounded-full mb-4" style={{ backgroundColor: `${step.color}40` }} />
                  <h3 className="text-base font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 border-t border-blue-500/8">
        <div className="max-w-5xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-[11px] text-violet-400 uppercase tracking-[0.2em] font-mono mb-3">Example</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">A pricing decision review</h2>
              <p className="text-slate-500 text-base max-w-2xl mx-auto">
                DecisionBoard is strongest when it helps a team pressure-test a consequential choice, not when it acts like a generic chat toy.
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={150}>
            <ExampleShowcase />
          </ScrollReveal>
        </div>
      </section>

      <section className="py-24 border-t border-blue-500/8">
        <div className="max-w-5xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-[11px] text-violet-400 uppercase tracking-[0.2em] font-mono mb-3">Use cases</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Where it becomes useful</h2>
            </div>
          </ScrollReveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: '💰', title: 'Pricing reviews', body: 'Compare packaging or monetization changes before rolling them out.' },
              { icon: '🎯', title: 'Product bets', body: 'Pressure-test roadmap tradeoffs, feature investments, and strategic pivots.' },
              { icon: '👥', title: 'Hiring choices', body: 'Review the ROI and risk of senior hires versus process or product improvements.' },
              { icon: '🏗️', title: 'Architecture reviews', body: 'Weigh technical bets, migration risk, and execution constraints.' },
              { icon: '🌍', title: 'Expansion decisions', body: 'Evaluate new markets, compliance exposure, and operational readiness.' },
              { icon: '📈', title: 'Fundraising timing', body: 'Test scenarios around timing, dilution, runway, and metrics maturity.' },
            ].map((item, i) => (
              <ScrollReveal key={item.title} delay={i * 80}>
                <div className="card-hover rounded-xl border border-blue-500/8 bg-blue-500/[0.02] p-5">
                  <span className="text-2xl mb-3 block">{item.icon}</span>
                  <h3 className="text-sm font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 border-t border-blue-500/8">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-8">
            <ScrollReveal direction="left">
              <div className="card-hover rounded-xl border border-blue-500/8 bg-blue-500/[0.03] p-6 h-full">
                <p className="text-[10px] font-mono text-violet-400 uppercase tracking-widest mb-4">Why OSS</p>
                <h3 className="text-2xl font-bold text-white mb-4">Local-first by design</h3>
                <ul className="space-y-3 text-sm text-slate-400">
                  <li className="flex items-start gap-2.5"><ShieldCheck className="w-4 h-4 mt-0.5 text-violet-400 flex-shrink-0" />Bring your own API key and keep sensitive decision context on your own machine.</li>
                  <li className="flex items-start gap-2.5"><FileText className="w-4 h-4 mt-0.5 text-violet-400 flex-shrink-0" />Simulations persist locally so you can reopen and share a private memo link later.</li>
                  <li className="flex items-start gap-2.5"><GitBranch className="w-4 h-4 mt-0.5 text-violet-400 flex-shrink-0" />The core is open to forks, presets, integrations, and domain-specific review boards.</li>
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right">
              <div className="card-hover rounded-xl border border-violet-500/20 bg-violet-950/10 p-6 h-full">
                <p className="text-[10px] font-mono text-violet-400 uppercase tracking-widest mb-4">Direction</p>
                <h3 className="text-2xl font-bold text-white mb-4">From agent demo to decision system</h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                  The product direction is simple: less generic prompting, more structured decision review. Better briefs in, sharper memos out.
                </p>
                <div className="space-y-2.5 text-sm text-slate-300">
                  <div>Decision brief inputs instead of one blank prompt</div>
                  <div>Memo-style outputs with recommendation, risks, missing data, and next steps</div>
                  <div>Reusable review patterns for pricing, product, hiring, and architecture</div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <footer className="border-t border-blue-500/8 py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white">DecisionBoard</span>
            <span className="text-slate-700 text-sm">· MIT License</span>
          </div>
          <div className="flex items-center gap-5 text-xs text-slate-700">
            <a href="https://github.com/Christos16/DecisionBoard" target="_blank" rel="noopener noreferrer" className="hover:text-slate-400 transition-colors flex items-center gap-1">
              <Github className="w-3.5 h-3.5" />
              GitHub
            </a>
            <Link href="/simulate" className="hover:text-slate-400 transition-colors">
              Run a review
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
