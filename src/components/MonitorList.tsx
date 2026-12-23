import { uptime } from '../lib/stats'
import { displayUrl } from '../lib/url'
import type { Monitor } from '../types'
import { StatusLabel } from './StatusLabel'

interface Props {
  monitors: Monitor[]
  selectedId?: string
  onSelect: (id: string) => void
}

export function MonitorList({ monitors, selectedId, onSelect }: Props) {
  return (
    <ul className="monitors">
      {monitors.map((monitor) => {
        const last = monitor.checks.at(-1)
        const up = uptime(monitor.checks)
        return (
          <li key={monitor.id}>
            <button aria-pressed={monitor.id === selectedId} onClick={() => onSelect(monitor.id)}>
              <span className="name">{displayUrl(monitor.url)}</span>
              {last && <StatusLabel status={last.status} />}
              <span className="beats" aria-hidden="true">
                {monitor.checks.map((c) => <i key={c.at} className={`beat-${c.status}`} />)}
              </span>
              <span className="num up">{up === null ? '–' : `${up.toFixed(1)}%`}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
