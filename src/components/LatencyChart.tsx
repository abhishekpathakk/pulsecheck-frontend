import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Check } from '../types'

const W = 460, H = 170, LEFT = 50, RIGHT = 10, TOP = 14, BOTTOM = 28
const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

/** Rounds the axis top up so that the halfway label is a clean number too. */
function axisTop(max: number): number {
  const step = 10 ** Math.floor(Math.log10(Math.max(max, 1)))
  return [1, 2, 4, 6, 8, 10].map((n) => n * step).find((n) => n >= max) ?? max
}

export function LatencyChart({ checks }: { checks: Check[] }) {
  const [active, setActive] = useState<number | null>(null)
  const top = axisTop(Math.max(0, ...checks.filter((c) => c.status !== 'down').map((c) => c.ms)))
  const x = (i: number) => LEFT + (i / (checks.length - 1)) * (W - LEFT - RIGHT)
  const y = (ms: number) => H - BOTTOM - (ms / top) * (H - TOP - BOTTOM)

  // Failed checks have no response time, so the line breaks instead of dropping to zero.
  let pen = 'M'
  const line = checks.map((c, i) => {
    if (c.status === 'down') { pen = 'M'; return '' }
    const point = `${pen}${x(i).toFixed(1)} ${y(c.ms).toFixed(1)}`
    pen = 'L'
    return point
  }).join('')

  function move(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = (((event.clientX - box.left) / box.width) * W - LEFT) / (W - LEFT - RIGHT)
    setActive(Math.min(checks.length - 1, Math.max(0, Math.round(ratio * (checks.length - 1)))))
  }
  function key(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setActive((i) => Math.min(checks.length - 1, Math.max(0, (i ?? checks.length - 1) + step)))
  }

  const current = active === null ? undefined : checks[active]
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" tabIndex={0}
        aria-label={`Response time over the last ${checks.length} checks. Use the left and right arrow keys to read values.`}
        onPointerMove={move} onPointerLeave={() => setActive(null)} onKeyDown={key} onBlur={() => setActive(null)}>
        {[0, top / 2, top].map((v) => (
          <g key={v}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} className={v ? 'grid' : 'axis'} />
            <text x={LEFT - 8} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <text x={LEFT} y={H - 6}>{time(checks[0]!.at)}</text>
        <text x={W - RIGHT} y={H - 6} textAnchor="end">{time(checks.at(-1)!.at)}</text>
        {checks.map((c, i) => c.status === 'down' && (
          <rect key={c.at} x={x(i) - 3} width="6" y={y(0) - 8} height="8" className="fill-down" />
        ))}
        <path d={line} className="line" />
        {active !== null && current && (
          <>
            <line x1={x(active)} x2={x(active)} y1={TOP} y2={y(0)} className="cross" />
            {current.status !== 'down' && <circle cx={x(active)} cy={y(current.ms)} r="5" className="dot" />}
          </>
        )}
      </svg>
      {active !== null && current && (
        <div className="tip" role="status" style={{ left: `${Math.min(86, Math.max(16, (x(active) / W) * 100))}%` }}>
          <b>{current.status === 'down' ? 'Down' : `${current.ms} ms`}</b> {time(current.at)}
        </div>
      )}
    </div>
  )
}
