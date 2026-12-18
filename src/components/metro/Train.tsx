import type { Ref } from 'react'

interface Props {
  /** Bound to the motion engine, which sets the transform on every frame. */
  bindRef: Ref<SVGGElement>
  label: string
  tone?: 'line' | 'pass' | 'block'
  color: string
  scale?: number
}

/** A metro train riding above the track. Its position is driven from outside. */
export function Train({ bindRef, label, tone = 'line', color, scale = 1 }: Props) {
  const fill = tone === 'block' ? 'var(--block)' : tone === 'pass' ? 'var(--pass)' : color
  return (
    <g ref={bindRef} className="train" aria-hidden="true">
      <g transform={`scale(${scale})`}>
        {label && (
          <text className="train-label" x="0" y="-52" textAnchor="middle">
            {label}
          </text>
        )}
        <rect className="train-body" x="-38" y="-42" width="76" height="30" rx="10" style={{ fill }} />
        <rect x="-38" y="-20" width="76" height="4" rx="2" fill="var(--train-stripe)" />
        {[-28, -10, 8].map((x) => (
          <rect key={x} x={x} y="-36" width="14" height="10" rx="2.5" fill="var(--station-fill)" />
        ))}
        <rect x="26" y="-36" width="6" height="14" rx="2" fill="var(--station-fill)" />
        <circle cx="-24" cy="-10" r="3.2" fill="var(--track-strong)" />
        <circle cx="24" cy="-10" r="3.2" fill="var(--track-strong)" />
      </g>
    </g>
  )
}
