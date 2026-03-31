'use client'

// Simplified animated globe visualization with agent nodes
// Pure SVG + CSS, no external dependencies
// Enhanced with premium visual effects

const W = 520
const H = 520
const CX = W / 2
const CY = H / 2
const R = 220 // globe radius

// Convert lat/lon to x,y on a spherical projection
// (simplified — assumes front-facing hemisphere)
function latLonToXY(lat: number, lon: number) {
  const phi = (lat * Math.PI) / 180
  const lam = (lon * Math.PI) / 180
  // Orthographic-like projection
  const x = CX + R * Math.cos(phi) * Math.sin(lam)
  const y = CY - R * Math.sin(phi)
  const visible = Math.cos(phi) * Math.cos(lam) > -0.2
  return { x, y, visible }
}

// Agent nodes scattered across the globe
const NODES = [
  { lat: 40, lon: -74, label: 'Skeptic', color: '#fbbf24', emoji: '🤨' },
  { lat: 51, lon: 0, label: 'Expert', color: '#60a5fa', emoji: '🎓' },
  { lat: 35, lon: 139, label: 'Innovator', color: '#a78bfa', emoji: '💡' },
  { lat: -23, lon: -46, label: 'Optimist', color: '#4ade80', emoji: '🌟' },
  { lat: 28, lon: 77, label: 'Risk Analyst', color: '#fb923c', emoji: '⚠️' },
  { lat: 55, lon: 37, label: "Devil's Adv.", color: '#f87171', emoji: '😈' },
  { lat: -33, lon: 151, label: 'Pragmatist', color: '#94a3b8', emoji: '⚙️' },
  { lat: 1, lon: 103, label: 'Ethicist', color: '#2dd4bf', emoji: '⚖️' },
]

// Connection pairs (by index)
const CONNECTIONS = [[0, 1], [1, 2], [2, 4], [0, 5], [3, 6], [1, 7], [4, 5]]

// Latitude lines
const LAT_LINES = [-60, -30, 0, 30, 60]
// Longitude lines (rendered as arcs)
const LON_LINES = [-120, -60, 0, 60, 120]

// Floating particle definitions (predefined positions and motion)
const PARTICLES = [
  { cx: 140, cy: 160, dx: 12, dy: -18, dur: '7s', delay: '0s' },
  { cx: 380, cy: 130, dx: -15, dy: 10, dur: '9s', delay: '1s' },
  { cx: 310, cy: 380, dx: 8, dy: -14, dur: '8s', delay: '0.5s' },
  { cx: 170, cy: 340, dx: -10, dy: 16, dur: '10s', delay: '2s' },
  { cx: 420, cy: 260, dx: -18, dy: -8, dur: '7.5s', delay: '0.8s' },
  { cx: 200, cy: 240, dx: 14, dy: 12, dur: '9.5s', delay: '1.5s' },
  { cx: 350, cy: 200, dx: -8, dy: -20, dur: '8.5s', delay: '3s' },
  { cx: 260, cy: 150, dx: 10, dy: 15, dur: '11s', delay: '0.3s' },
  { cx: 130, cy: 280, dx: 16, dy: -6, dur: '7.8s', delay: '2.5s' },
  { cx: 400, cy: 340, dx: -12, dy: -12, dur: '10.5s', delay: '1.2s' },
]

function GlobeLine({ lat }: { lat: number }) {
  const phi = (lat * Math.PI) / 180
  const ry2 = R * Math.abs(Math.cos(phi)) * 0.15
  const rx2 = R * Math.abs(Math.cos(phi))
  const cy2 = CY - R * Math.sin(phi)
  if (rx2 < 5) return null
  return (
    <ellipse
      cx={CX} cy={cy2}
      rx={rx2} ry={ry2}
      fill="none"
      stroke="rgba(99,144,255,0.20)"
      strokeWidth="0.8"
    />
  )
}

function LongitudeLine({ lon }: { lon: number }) {
  const pts: string[] = []
  for (let lat = -80; lat <= 80; lat += 10) {
    const { x, y, visible } = latLonToXY(lat, lon)
    if (visible) pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  if (pts.length < 2) return null
  return (
    <polyline
      points={pts.join(' ')}
      fill="none"
      stroke="rgba(99,144,255,0.16)"
      strokeWidth="0.8"
    />
  )
}

const KEYFRAMES_CSS = `
  @keyframes flow-dash {
    to { stroke-dashoffset: -20; }
  }
  @keyframes ring-expand {
    0% { r: 4; opacity: 0.7; }
    100% { r: 22; opacity: 0; }
  }
  @keyframes ring-expand-2 {
    0% { r: 4; opacity: 0.5; }
    100% { r: 30; opacity: 0; }
  }
  @keyframes node-pulse {
    0%, 100% { opacity: 0.9; r: 5; }
    50% { opacity: 1; r: 6.5; }
  }
  @keyframes globe-oscillate {
    0%, 100% { transform: rotate(-0.5deg); }
    50% { transform: rotate(0.5deg); }
  }
  @keyframes globe-float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-8px); }
  }
  @keyframes satellite-orbit {
    0% {
      transform: translate(0px, 0px);
    }
    25% {
      transform: translate(${R * 1.15}px, ${R * 0.35}px);
    }
    50% {
      transform: translate(0px, ${R * 0.7}px);
    }
    75% {
      transform: translate(${-R * 1.15}px, ${R * 0.35}px);
    }
    100% {
      transform: translate(0px, 0px);
    }
  }
  @keyframes scan-line {
    0% { transform: translateY(${-R}px); opacity: 0; }
    5% { opacity: 0.6; }
    90% { opacity: 0.6; }
    100% { transform: translateY(${R}px); opacity: 0; }
  }
  @keyframes particle-float-0 {
    0%, 100% { transform: translate(0px, 0px); opacity: 0.3; }
    25% { transform: translate(12px, -18px); opacity: 0.7; }
    50% { transform: translate(-5px, -8px); opacity: 0.4; }
    75% { transform: translate(8px, 10px); opacity: 0.6; }
  }
  @keyframes particle-float-1 {
    0%, 100% { transform: translate(0px, 0px); opacity: 0.4; }
    25% { transform: translate(-15px, 10px); opacity: 0.6; }
    50% { transform: translate(7px, 18px); opacity: 0.3; }
    75% { transform: translate(-10px, -5px); opacity: 0.7; }
  }
  @keyframes particle-float-2 {
    0%, 100% { transform: translate(0px, 0px); opacity: 0.5; }
    25% { transform: translate(8px, -14px); opacity: 0.3; }
    50% { transform: translate(-12px, 6px); opacity: 0.7; }
    75% { transform: translate(5px, -20px); opacity: 0.4; }
  }
  @keyframes particle-float-3 {
    0%, 100% { transform: translate(0px, 0px); opacity: 0.3; }
    25% { transform: translate(-10px, 16px); opacity: 0.5; }
    50% { transform: translate(14px, -4px); opacity: 0.7; }
    75% { transform: translate(-6px, 12px); opacity: 0.4; }
  }
  @keyframes particle-float-4 {
    0%, 100% { transform: translate(0px, 0px); opacity: 0.4; }
    25% { transform: translate(-18px, -8px); opacity: 0.7; }
    50% { transform: translate(10px, 14px); opacity: 0.3; }
    75% { transform: translate(-5px, -16px); opacity: 0.6; }
  }
  @keyframes satellite-glow {
    0%, 100% { opacity: 0.6; r: 2; }
    50% { opacity: 1; r: 3; }
  }
`

export function GlobeViz() {
  const nodePositions = NODES.map((n) => ({
    ...n,
    ...latLonToXY(n.lat, n.lon),
  })).filter((n) => n.visible)

  return (
    <div
      className="relative select-none"
      style={{
        width: W,
        height: H,
        maxWidth: '100%',
        animation: 'globe-float 6s ease-in-out infinite',
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <style>{KEYFRAMES_CSS}</style>

          {/* Globe gradient fill */}
          <radialGradient id="globe-fill" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#1a3a7a" />
            <stop offset="40%" stopColor="#0d2050" />
            <stop offset="75%" stopColor="#07132e" />
            <stop offset="100%" stopColor="#040c1f" />
          </radialGradient>

          {/* Globe rim glow */}
          <radialGradient id="globe-rim" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="transparent" />
            <stop offset="90%" stopColor="rgba(99,144,255,0.18)" />
            <stop offset="100%" stopColor="rgba(124,58,237,0.30)" />
          </radialGradient>

          {/* Deeper atmosphere gradient */}
          <radialGradient id="atmo-outer" cx="50%" cy="50%" r="50%">
            <stop offset="80%" stopColor="transparent" />
            <stop offset="90%" stopColor="rgba(99,144,255,0.06)" />
            <stop offset="95%" stopColor="rgba(124,58,237,0.10)" />
            <stop offset="100%" stopColor="rgba(59,130,246,0.04)" />
          </radialGradient>

          <radialGradient id="atmo-mid" cx="50%" cy="50%" r="50%">
            <stop offset="75%" stopColor="transparent" />
            <stop offset="88%" stopColor="rgba(99,144,255,0.08)" />
            <stop offset="100%" stopColor="rgba(139,92,246,0.15)" />
          </radialGradient>

          {/* Clip to globe circle */}
          <clipPath id="globe-clip">
            <circle cx={CX} cy={CY} r={R} />
          </clipPath>

          {/* Node glow filters */}
          {NODES.map((n, i) => (
            <filter key={i} id={`glow-${i}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}

          {/* Neon line glow filter */}
          <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Scan line gradient */}
          <linearGradient id="scan-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(99,144,255,0)" />
            <stop offset="40%" stopColor="rgba(99,144,255,0.12)" />
            <stop offset="50%" stopColor="rgba(139,92,246,0.25)" />
            <stop offset="60%" stopColor="rgba(99,144,255,0.12)" />
            <stop offset="100%" stopColor="rgba(99,144,255,0)" />
          </linearGradient>

          {/* Satellite glow filter */}
          <filter id="sat-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Globe group with subtle oscillation */}
        <g style={{
          transformOrigin: `${CX}px ${CY}px`,
          animation: 'globe-oscillate 20s ease-in-out infinite',
        }}>
          {/* Layered atmosphere glow */}
          <circle cx={CX} cy={CY} r={R + 48} fill="none" stroke="rgba(59,130,246,0.02)" strokeWidth="18" />
          <circle cx={CX} cy={CY} r={R + 36} fill="none" stroke="rgba(99,144,255,0.03)" strokeWidth="14" />
          <circle cx={CX} cy={CY} r={R + 26} fill="none" stroke="rgba(99,144,255,0.05)" strokeWidth="12" />
          <circle cx={CX} cy={CY} r={R + 18} fill="none" stroke="rgba(124,58,237,0.08)" strokeWidth="8" />
          <circle cx={CX} cy={CY} r={R + 10} fill="none" stroke="rgba(99,144,255,0.12)" strokeWidth="6" />
          <circle cx={CX} cy={CY} r={R + 5} fill="none" stroke="rgba(139,92,246,0.18)" strokeWidth="3" />
          <circle cx={CX} cy={CY} r={R + 3} fill="none" stroke="rgba(124,58,237,0.25)" strokeWidth="2" />

          {/* Extra atmosphere fill rings */}
          <circle cx={CX} cy={CY} r={R + 40} fill="url(#atmo-outer)" />
          <circle cx={CX} cy={CY} r={R + 20} fill="url(#atmo-mid)" />

          {/* Globe base */}
          <circle cx={CX} cy={CY} r={R} fill="url(#globe-fill)" />

          {/* Grid lines clipped to globe */}
          <g clipPath="url(#globe-clip)">
            {LAT_LINES.map((lat) => <GlobeLine key={lat} lat={lat} />)}
            {LON_LINES.map((lon) => <LongitudeLine key={lon} lon={lon} />)}

            {/* Simplified continent outlines (abstract blobs) */}
            <path
              d="M 170 160 Q 185 140 210 145 Q 240 150 245 170 Q 250 195 235 215 Q 215 230 195 220 Q 175 210 165 190 Q 160 175 170 160 Z"
              fill="rgba(40,90,180,0.45)" stroke="rgba(100,160,255,0.25)" strokeWidth="0.8"
            />
            <path
              d="M 295 150 Q 315 140 330 148 Q 345 158 338 172 Q 328 182 312 178 Q 296 172 290 160 Q 288 154 295 150 Z"
              fill="rgba(40,90,180,0.45)" stroke="rgba(100,160,255,0.25)" strokeWidth="0.8"
            />
            <path
              d="M 295 185 Q 318 178 325 198 Q 330 220 318 248 Q 305 268 288 260 Q 274 248 275 225 Q 276 200 295 185 Z"
              fill="rgba(40,90,180,0.45)" stroke="rgba(100,160,255,0.25)" strokeWidth="0.8"
            />
            <path
              d="M 345 145 Q 390 130 420 148 Q 445 162 440 188 Q 432 210 408 215 Q 380 218 358 205 Q 338 190 335 168 Q 334 153 345 145 Z"
              fill="rgba(40,90,180,0.38)" stroke="rgba(100,160,255,0.20)" strokeWidth="0.8"
            />
            <path
              d="M 210 248 Q 228 238 242 252 Q 252 268 245 295 Q 235 318 215 320 Q 196 318 190 298 Q 185 275 195 258 Q 202 248 210 248 Z"
              fill="rgba(40,90,180,0.38)" stroke="rgba(100,160,255,0.20)" strokeWidth="0.8"
            />

            {/* Scan line */}
            <rect
              x={CX - R}
              y={CY}
              width={R * 2}
              height={30}
              fill="url(#scan-grad)"
              style={{
                animation: `scan-line 8s linear infinite`,
              }}
            />
          </g>

          {/* Globe rim overlay */}
          <circle cx={CX} cy={CY} r={R} fill="url(#globe-rim)" />

          {/* Connection lines between agents - with neon glow */}
          {CONNECTIONS.map(([a, b], i) => {
            const na = nodePositions.find((n) => n.label === NODES[a].label)
            const nb = nodePositions.find((n) => n.label === NODES[b].label)
            if (!na || !nb) return null
            const mx = (na.x + nb.x) / 2
            const my = (na.y + nb.y) / 2 - 25
            const pathD = `M ${na.x} ${na.y} Q ${mx} ${my} ${nb.x} ${nb.y}`
            return (
              <g key={i}>
                {/* Glow layer behind */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={na.color}
                  strokeWidth="4"
                  strokeOpacity="0.1"
                  filter="url(#neon-glow)"
                  strokeDasharray="4 4"
                  style={{
                    animation: `flow-dash ${2 + i * 0.3}s linear infinite`,
                  }}
                />
                {/* Main line */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={na.color}
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                  strokeDasharray="4 4"
                  style={{
                    animation: `flow-dash ${2 + i * 0.3}s linear infinite`,
                  }}
                />
              </g>
            )
          })}

          {/* Agent nodes */}
          {nodePositions.map((node, i) => (
            <g key={i}>
              {/* First pulse ring */}
              <circle
                cx={node.x} cy={node.y}
                r="4"
                fill="none"
                stroke={node.color}
                strokeWidth="1.5"
                opacity="0.7"
                style={{
                  animation: `ring-expand ${2 + i * 0.4}s ease-out ${i * 0.6}s infinite`,
                }}
              />
              {/* Second pulse ring - staggered for radar double-pulse */}
              <circle
                cx={node.x} cy={node.y}
                r="4"
                fill="none"
                stroke={node.color}
                strokeWidth="1"
                opacity="0.5"
                style={{
                  animation: `ring-expand-2 ${2 + i * 0.4}s ease-out ${i * 0.6 + 0.8}s infinite`,
                }}
              />
              {/* Node dot */}
              <circle
                cx={node.x} cy={node.y}
                r="5"
                fill={node.color}
                opacity="0.9"
                filter={`url(#glow-${i})`}
                style={{ animation: `node-pulse ${1.8 + i * 0.2}s ease-in-out ${i * 0.3}s infinite` }}
              />
            </g>
          ))}

          {/* Agent labels */}
          {nodePositions.map((node, i) => {
            const labelY = node.y > CY ? node.y + 18 : node.y - 12
            return (
              <text
                key={i}
                x={node.x} y={labelY}
                textAnchor="middle"
                fontSize="9"
                fontFamily="monospace"
                fill={node.color}
                opacity="0.8"
              >
                {node.emoji} {node.label}
              </text>
            )
          })}

          {/* Floating particles */}
          {PARTICLES.map((p, i) => (
            <circle
              key={`particle-${i}`}
              cx={p.cx}
              cy={p.cy}
              r={i % 3 === 0 ? 1.5 : 1}
              fill={i % 2 === 0 ? 'rgba(99,144,255,0.6)' : 'rgba(139,92,246,0.5)'}
              style={{
                animation: `particle-float-${i % 5} ${p.dur} ease-in-out ${p.delay} infinite`,
              }}
            />
          ))}

          {/* Orbiting satellite */}
          <g style={{
            transformOrigin: `${CX}px ${CY - R * 0.35}px`,
            animation: `satellite-orbit 12s linear infinite`,
          }}>
            {/* Satellite trail glow */}
            <circle
              cx={CX}
              cy={CY - R * 0.35}
              r="4"
              fill="rgba(99,200,255,0.15)"
              filter="url(#sat-glow)"
            />
            {/* Satellite dot */}
            <circle
              cx={CX}
              cy={CY - R * 0.35}
              r="2"
              fill="#67e8f9"
              style={{
                animation: 'satellite-glow 1.5s ease-in-out infinite',
              }}
              filter="url(#sat-glow)"
            />
          </g>

          {/* Center status */}
          <text x={CX} y={CY + R + 48} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="rgba(99,144,255,0.4)">
            {nodePositions.length} agents · {CONNECTIONS.length} active connections
          </text>
        </g>
      </svg>
    </div>
  )
}
