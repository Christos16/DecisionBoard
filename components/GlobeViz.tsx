'use client'

// Simplified animated globe visualization with agent nodes
// Pure SVG + CSS, no external dependencies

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

function GlobeLine({ lat }: { lat: number }) {
  // Ellipse approximation of a latitude circle in orthographic projection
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
  // Vertical arc on the sphere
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

export function GlobeViz() {
  const nodePositions = NODES.map((n) => ({
    ...n,
    ...latLonToXY(n.lat, n.lon),
  })).filter((n) => n.visible)

  return (
    <div className="relative select-none" style={{ width: W, height: H, maxWidth: '100%' }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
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
        </defs>

        {/* Outer atmosphere glow */}
        <circle cx={CX} cy={CY} r={R + 26} fill="none" stroke="rgba(99,144,255,0.04)" strokeWidth="26" />
        <circle cx={CX} cy={CY} r={R + 10} fill="none" stroke="rgba(99,144,255,0.10)" strokeWidth="10" />
        <circle cx={CX} cy={CY} r={R + 3} fill="none" stroke="rgba(124,58,237,0.22)" strokeWidth="3" />

        {/* Globe base */}
        <circle cx={CX} cy={CY} r={R} fill="url(#globe-fill)" />

        {/* Grid lines clipped to globe */}
        <g clipPath="url(#globe-clip)">
          {LAT_LINES.map((lat) => <GlobeLine key={lat} lat={lat} />)}
          {LON_LINES.map((lon) => <LongitudeLine key={lon} lon={lon} />)}

          {/* Simplified continent outlines (abstract blobs) */}
          {/* North America */}
          <path
            d="M 170 160 Q 185 140 210 145 Q 240 150 245 170 Q 250 195 235 215 Q 215 230 195 220 Q 175 210 165 190 Q 160 175 170 160 Z"
            fill="rgba(40,90,180,0.45)" stroke="rgba(100,160,255,0.25)" strokeWidth="0.8"
          />
          {/* Europe */}
          <path
            d="M 295 150 Q 315 140 330 148 Q 345 158 338 172 Q 328 182 312 178 Q 296 172 290 160 Q 288 154 295 150 Z"
            fill="rgba(40,90,180,0.45)" stroke="rgba(100,160,255,0.25)" strokeWidth="0.8"
          />
          {/* Africa */}
          <path
            d="M 295 185 Q 318 178 325 198 Q 330 220 318 248 Q 305 268 288 260 Q 274 248 275 225 Q 276 200 295 185 Z"
            fill="rgba(40,90,180,0.45)" stroke="rgba(100,160,255,0.25)" strokeWidth="0.8"
          />
          {/* Asia blob */}
          <path
            d="M 345 145 Q 390 130 420 148 Q 445 162 440 188 Q 432 210 408 215 Q 380 218 358 205 Q 338 190 335 168 Q 334 153 345 145 Z"
            fill="rgba(40,90,180,0.38)" stroke="rgba(100,160,255,0.20)" strokeWidth="0.8"
          />
          {/* South America */}
          <path
            d="M 210 248 Q 228 238 242 252 Q 252 268 245 295 Q 235 318 215 320 Q 196 318 190 298 Q 185 275 195 258 Q 202 248 210 248 Z"
            fill="rgba(40,90,180,0.38)" stroke="rgba(100,160,255,0.20)" strokeWidth="0.8"
          />
        </g>

        {/* Globe rim overlay */}
        <circle cx={CX} cy={CY} r={R} fill="url(#globe-rim)" />

        {/* Connection lines between agents */}
        {CONNECTIONS.map(([a, b], i) => {
          const na = nodePositions.find((n) => n.label === NODES[a].label)
          const nb = nodePositions.find((n) => n.label === NODES[b].label)
          if (!na || !nb) return null
          const mx = (na.x + nb.x) / 2
          const my = (na.y + nb.y) / 2 - 25
          return (
            <path
              key={i}
              d={`M ${na.x} ${na.y} Q ${mx} ${my} ${nb.x} ${nb.y}`}
              fill="none"
              stroke={na.color}
              strokeWidth="1"
              strokeOpacity="0.3"
              strokeDasharray="4 4"
              style={{
                animation: `flow-dash ${2 + i * 0.3}s linear infinite`,
              }}
            />
          )
        })}

        {/* Agent nodes */}
        {nodePositions.map((node, i) => (
          <g key={i}>
            {/* Pulse ring */}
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

        {/* Center status */}
        <text x={CX} y={CY + R + 40} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="rgba(99,144,255,0.4)">
          {nodePositions.length} agents · {CONNECTIONS.length} active connections
        </text>
      </svg>
    </div>
  )
}
