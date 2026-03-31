import { Suspense } from 'react'
import Link from 'next/link'
import { ChevronLeft, Terminal } from 'lucide-react'
import { SimulationForm } from '@/components/SimulationForm'
import { HostedCTACard } from '@/components/HostedCTA'
import { hasAnyApiKey as hasApiKey } from '@/lib/llm'

export const metadata = {
  title: 'Run a Decision Review — DecisionBoard',
  description: 'Structure a decision, run a multi-agent review, and get a memo with recommendation, risks, and next steps.',
}

export default function SimulatePage() {
  const apiKeySet = hasApiKey()

  return (
    <div className="min-h-screen bg-[#09090b]">
      {/* Subtle top gradient */}
      <div className="pointer-events-none absolute inset-x-0 top-14 h-64 bg-gradient-to-b from-violet-950/10 to-transparent" />

      <div className="relative max-w-2xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-10">
          <Link
            href="/"
            className="flex items-center gap-1 text-zinc-600 hover:text-zinc-300 text-sm transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Home
          </Link>
          <span className="text-zinc-700">/</span>
          <span className="text-zinc-400 text-sm">New simulation</span>
        </div>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
            Run a Decision Review
          </h1>
          <p className="text-zinc-500 text-base">
            Turn a messy decision into a structured review. Define the options, constraints, and success criteria, then let the panel pressure-test the path.
          </p>
        </div>

        {/* No API key state */}
        {!apiKeySet && (
          <div className="mb-8 space-y-4">
            <HostedCTACard />

            <div className="rounded-lg border border-white/6 bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 mb-3">
                <Terminal className="w-3.5 h-3.5 text-zinc-600" />
                <p className="text-xs text-zinc-500 font-medium">Local setup</p>
              </div>
              <ol className="text-xs text-zinc-600 space-y-1.5 list-decimal list-inside">
                <li>
                  Get an API key from{' '}
                  <a
                    href="https://console.anthropic.com"
                    className="text-violet-400 hover:text-violet-300 transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Anthropic
                  </a>
                  {' '}or{' '}
                  <a
                    href="https://platform.openai.com/api-keys"
                    className="text-blue-400 hover:text-blue-300 transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    OpenAI
                  </a>
                </li>
                <li>
                  Create{' '}
                  <code className="text-zinc-400 bg-white/6 px-1.5 py-0.5 rounded font-mono">.env.local</code>
                  {' '}in the project root
                </li>
                <li>
                  Add{' '}
                  <code className="text-zinc-400 bg-white/6 px-1.5 py-0.5 rounded font-mono">ANTHROPIC_API_KEY=...</code>
                  {' '}or{' '}
                  <code className="text-zinc-400 bg-white/6 px-1.5 py-0.5 rounded font-mono">OPENAI_API_KEY=...</code>
                </li>
                <li>Restart the dev server</li>
              </ol>
            </div>
          </div>
        )}

        {/* Form */}
        <div className="rounded-xl border border-white/7 bg-white/[0.02] p-6 sm:p-8">
          <Suspense>
            <SimulationForm hasApiKey={apiKeySet} />
          </Suspense>
        </div>

        <p className="text-center text-xs text-zinc-700 mt-6 font-mono">
          Local-first decision software · Anthropic or OpenAI
        </p>
      </div>
    </div>
  )
}
