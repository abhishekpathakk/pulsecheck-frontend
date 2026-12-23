import { averageMs, incidents, uptime } from '../lib/stats'
import { displayUrl } from '../lib/url'
import type { Monitor } from '../types'
import { LatencyChart } from './LatencyChart'
import { StatusLabel } from './StatusLabel'

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export function MonitorDetail({ monitor, onRemove }: { monitor: Monitor; onRemove: () => void }) {
  const { checks } = monitor
  const last = checks.at(-1)
  const up = uptime(checks)
  const average = averageMs(checks)
  const outages = incidents(checks)

  return (
    <article className="detail" aria-label={`Details for ${displayUrl(monitor.url)}`}>
      <header>
        <div>
          <h3>{displayUrl(monitor.url)}</h3>
          {!last && <p className="muted">Waiting for the first check…</p>}
          {last && <p><StatusLabel status={last.status} /> <span className="muted">Last checked {time(last.at)}{last.reason && ` · ${last.reason}`}</span></p>}
        </div>
        <button className="link" onClick={onRemove}>Remove</button>
      </header>
      <dl>
        <div><dt>Uptime</dt><dd>{up === null ? '–' : `${up.toFixed(1)}%`}</dd></div>
        <div><dt>Average response</dt><dd>{average === null ? '–' : `${average} ms`}</dd></div>
        <div><dt>Incidents</dt><dd>{outages.length}</dd></div>
      </dl>

      <h4>Response time (ms)</h4>
      {checks.length > 1 ? <LatencyChart checks={checks} /> : <p className="muted">The chart appears after the second check.</p>}

      <h4>Incidents</h4>
      {outages.length === 0 && <p className="muted">None in this period.</p>}
      <ul className="incidents">
        {outages.map((o) => (
          <li key={o.from}>
            <b>{o.reason}</b>
            <span className="muted">
              {o.to ? `${time(o.from)} to ${time(o.to)}, ${Math.round((o.to - o.from) / 60_000)} min` : `Since ${time(o.from)}, still down`}
            </span>
          </li>
        ))}
      </ul>

      <details>
        <summary>All checks as a table</summary>
        <div className="scroll">
          <table>
            <thead><tr><th>Time</th><th>Status</th><th className="num">Response</th></tr></thead>
            <tbody>
              {checks.toReversed().map((c) => (
                <tr key={c.at}><td>{time(c.at)}</td><td><StatusLabel status={c.status} /></td><td className="num">{c.status === 'down' ? '–' : `${c.ms} ms`}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  )
}
