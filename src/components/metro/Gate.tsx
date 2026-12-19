export type GateTone = 'idle' | 'pass' | 'block' | 'warn'

/** A security or quality gate (portique) straddling the track. `half` is half its width, `height` how far it rises above the track. */
export function Gate({
  x,
  y,
  tone,
  half = 26,
  height = 62,
  label,
}: {
  x: number
  y: number
  tone: GateTone
  half?: number
  height?: number
  /** Name shown above the gate. */
  label?: string
}) {
  const color =
    tone === 'block' ? 'var(--block)' : tone === 'pass' ? 'var(--pass)' : tone === 'warn' ? 'var(--warn)' : 'var(--track-strong)'
  return (
    <g className={`gate gate-${tone}`} aria-hidden="true" style={{ color }}>
      <rect x={x - half} y={y - height} width="6" height={height + 10} rx="2" fill="currentColor" />
      <rect x={x + half - 6} y={y - height} width="6" height={height + 10} rx="2" fill="currentColor" />
      <rect x={x - half - 2} y={y - height - 4} width={half * 2 + 4} height="10" rx="3" fill="currentColor" />
      <circle className="gate-light" cx={x} cy={y - height + 1} r="3" fill="var(--station-fill)" />
      {label && (
        <text className="dast-gate-label" x={x} y={y - height - 14} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  )
}
