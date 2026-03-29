'use client'

export function HostedCTABanner() {
  // Banner removed — cloud CTA is in the nav and landing page
  return null
}

export function HostedCTACard() {
  return (
    <div className="rounded-xl border border-violet-500/15 bg-violet-950/8 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] font-mono uppercase tracking-[0.18em] text-violet-400 mb-1">Open source</p>
          <h3 className="text-sm font-semibold text-white mb-1">Run it locally</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            DecisionBoard is designed to run with your own provider key so decision context stays on your machine.
          </p>
        </div>
      </div>
    </div>
  )
}
