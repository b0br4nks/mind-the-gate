import type { KeyboardEvent } from 'react'

export type StationState = 'idle' | 'reached' | 'current' | 'blocked' | 'selected'

interface Props {
  x: number
  y: number
  name: string
  role?: string
  /** Extra vertical offset for the labels, used to stagger them on narrow screens. */
  labelOffset?: number
  state: StationState
  color: string
  fontSize?: number
  onSelect?: () => void
  ariaLabel?: string
  pressed?: boolean
  /** Marks the station as something to click in the current task (dashed ring). */
  target?: boolean
}

/** A clickable station on a chapter diagram. Colors come from CSS variables only. */
export function Station({
  x,
  y,
  name,
  role,
  labelOffset = 0,
  state,
  color,
  fontSize = 17,
  onSelect,
  ariaLabel,
  pressed,
  target = false,
}: Props) {
  const stroke =
    state === 'blocked' ? 'var(--block)' : state === 'idle' ? 'var(--track)' : color
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect?.()
    }
  }
  return (
    <g
      className={`station station-${state}${target ? ' is-target' : ''}`}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      aria-label={ariaLabel ?? name}
      aria-pressed={pressed}
      onClick={onSelect}
      onKeyDown={onSelect ? onKeyDown : undefined}
    >
      <circle className="station-halo" cx={x} cy={y} r="26" style={{ fill: color }} />
      {target && <circle className="target-ring" cx={x} cy={y} r="23" />}
      <circle className="ring" cx={x} cy={y} r="15" fill="var(--station-fill)" style={{ stroke }} strokeWidth="5" />
      <circle className="station-core" cx={x} cy={y} r="5.5" style={{ fill: stroke }} />
      <text
        className="station-name"
        x={x}
        y={y + 46 + labelOffset}
        textAnchor="middle"
        fontSize={fontSize}
      >
        {name}
      </text>
      {role && (
        <text className="station-role" x={x} y={y + 66 + labelOffset} textAnchor="middle" fontSize={fontSize - 3}>
          {role}
        </text>
      )}
    </g>
  )
}
