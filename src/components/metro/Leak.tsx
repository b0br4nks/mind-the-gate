export interface LeakShape {
  d: string
  box: { x: number; y: number; w: number; h: number }
}

/** Keys leaving for the attacker's server: a red marching path and a box at its end. */
export function Leak({ shape, label, active }: { shape: LeakShape; label: string; active: boolean }) {
  const { d, box } = shape
  return (
    <g className={`exfil${active ? ' is-leaking' : ''}`} aria-hidden="true">
      <path className="attack-path is-exfil" d={d} />
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="8" className="server-box" />
      <text x={box.x + box.w / 2} y={box.y + box.h / 2 + 5} textAnchor="middle" className="server-label is-plain">
        {label}
      </text>
    </g>
  )
}
