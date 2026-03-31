import type { Metadata } from 'next'
import Link from 'next/link'
import { Github, Brain } from 'lucide-react'
import './globals.css'

export const metadata: Metadata = {
  title: 'DecisionBoard — Structured AI Decision Reviews',
  description: 'Run structured AI decision reviews with a local-first workflow: define the decision, pressure-test the options, and export a memo with recommendation, risks, and next steps.',
  keywords: ['AI', 'decision review', 'decision memo', 'multi-agent', 'strategy', 'pricing', 'product'],
  openGraph: {
    title: 'DecisionBoard — Structured AI Decision Reviews',
    description: 'Define the decision, run a structured review, and get a decision memo.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="grain antialiased min-h-screen bg-[#09090b] text-zinc-100">
        {/* Global nav */}
        <nav className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center px-6 border-b border-white/[0.06] glass">
          <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/20 flex items-center justify-center transition-colors group-hover:bg-violet-600/30">
                <Brain className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <span className="font-semibold text-white text-sm tracking-tight">DecisionBoard</span>
              <span className="hidden sm:inline text-[10px] text-zinc-600 border border-white/8 rounded px-1.5 py-0.5 font-mono">OSS</span>
            </Link>

            <div className="flex items-center gap-1">
              <a
                href="https://github.com/Christos16/DecisionBoard"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 h-8 px-3 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-white/6 text-sm transition-all"
              >
                <Github className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
              <Link
                href="/simulate"
                className="h-8 px-4 rounded-md bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors shadow-violet-glow flex items-center"
              >
                Run a Review
              </Link>
            </div>
          </div>
        </nav>

        {/* Page content (padded for fixed nav) */}
        <div className="pt-14">
          {children}
        </div>
      </body>
    </html>
  )
}
