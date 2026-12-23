import type { Status } from '../types'

const LABEL: Record<Status, string> = { online: 'Online', slow: 'Slow', blocked: 'Blocked', down: 'Down' }
const ICON: Record<Status, string> = {
  online: 'M4.5 8.2l2.4 2.4 4.6-5',
  slow: 'M8 4.5V8l2.3 1.6',
  blocked: 'M4.8 8h6.4',
  down: 'M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2',
}

/** Icon and word together, so the state never depends on colour alone. */
export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className="status">
      <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
        <circle cx="8" cy="8" r="8" className={`fill-${status}`} />
        <path d={ICON[status]} className={`icon icon-${status}`} />
      </svg>
      {LABEL[status]}
    </span>
  )
}
