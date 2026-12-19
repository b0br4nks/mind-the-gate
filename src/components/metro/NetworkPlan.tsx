import type { CSSProperties, ReactNode } from 'react'
import { t, type Lang, type Localized } from '../../i18n/strings'
import { roundedPath, wrapLabel, type LineNumber, type NetworkPlanData, type PlanLabel } from './plan'

const TRAIN = 26

const lineColors = (line: LineNumber) => ({ '--l': `var(--line-${line})`, '--on-l': `var(--on-line-${line})` }) as CSSProperties

/** What a point of the map says and opens. */
export interface PlanPoint {
  name: string
  href: string
  ariaLabel: string
  /** Chapter already finished: the dot is filled. */
  isDone?: boolean
  onPreview?: () => void
}

interface NetworkPlanProps {
  map: NetworkPlanData
  ariaLabel: string
  point: (id: string) => PlanPoint
  /** Trains go back and forth. Otherwise each one crosses its line once, then leaves. */
  isLooping?: boolean
  onLeave?: () => void
}

/** A metro map: rounded lines, white interchanges, trains gliding along, and every station a link to its chapter. */
export function NetworkPlan({ map, ariaLabel, point, isLooping = false, onLeave }: NetworkPlanProps) {
  const corridors = map.capsules?.filter((c) => c.isCorridor) ?? []
  const capsules = map.capsules?.filter((c) => !c.isCorridor) ?? []
  const { hub } = map
  return (
    <svg className={`plan${isLooping ? ' is-looping' : ''}`} viewBox={map.viewBox} role="group" aria-label={ariaLabel} onMouseLeave={onLeave}>
      <g aria-hidden="true">
        <path className="plan-river" d={map.river} />
        {corridors.map(({ from, to }) => (
          <g key={`${from}`}>
            <path className="plan-corridor" d={`M ${from.join(' ')} L ${to.join(' ')}`} />
            <path className="plan-corridor is-inner" d={`M ${from.join(' ')} L ${to.join(' ')}`} />
          </g>
        ))}
        {map.lines.map(({ line, points, bubble }, i) => {
          const { d, length } = roundedPath(points)
          return (
            <g key={line} style={{ ...lineColors(line), '--wait': `${i * 0.3}s`, '--run': `${TRAIN - length}px` } as CSSProperties}>
              <path className="plan-line" d={d} pathLength="1" />
              <path className="plan-train" d={d} strokeDasharray={`${TRAIN} ${length * 2}`} />
              <circle className="plan-bubble" cx={bubble[0]} cy={bubble[1]} r={map.bubbleR} />
              <text className="plan-number" x={bubble[0]} y={bubble[1]} dy="0.36em" textAnchor="middle" fontSize={map.bubbleR * 1.25}>
                {line}
              </text>
            </g>
          )
        })}
        {capsules.map(({ from, to }) => (
          <g key={`${from}`}>
            <path className="plan-hall" d={`M ${from.join(' ')} L ${to.join(' ')}`} />
            <path className="plan-hall is-inner" d={`M ${from.join(' ')} L ${to.join(' ')}`} />
          </g>
        ))}
        {hub && (
          <g className="plan-hub">
            <rect x={hub.x} y={hub.y} width={hub.w} height={hub.h} rx="24" />
            <text className="plan-hub-name" x={hub.x + hub.w / 2} y={hub.y + hub.h / 2 + 4} textAnchor="middle" fontSize={hub.h * 0.24}>
              PROD
            </text>
            <text className="plan-hub-sub" x={hub.x + hub.w / 2} y={hub.y + hub.h / 2 + 24} textAnchor="middle" fontSize="13.5">
              terminus
            </text>
          </g>
        )}
      </g>

      {map.interchanges?.map((c) => {
        const p = point(c.id)
        const plate = p.name.length * map.nameSize * 0.56 + 18
        const { x, y, anchor } = c.label
        const isEnd = anchor === 'end'
        return (
          <PointLink key={c.id} point={p} line={1}>
            <rect className="plan-capsule" x={c.x1 - 13} y={c.cy - 13} width={c.x2 - c.x1 + 26} height="26" rx="13" />
            {c.isTerminus ? (
              <>
                <rect className="plan-plate" x={isEnd ? x + 9 - plate : x - 9} y={y - map.nameSize * 1.02} width={plate} height={map.nameSize * 1.42} rx="5" />
                <text className="plan-name is-terminus" x={isEnd ? x + 9 - plate / 2 : x - 9 + plate / 2} y={y} textAnchor="middle" fontSize={map.nameSize}>
                  {p.name}
                </text>
              </>
            ) : (
              <text className="plan-name" x={x} y={y} textAnchor={anchor} fontSize={map.nameSize}>
                {p.name}
              </text>
            )}
          </PointLink>
        )
      })}

      {map.stations.map((s) => {
        const p = point(s.id)
        return (
          <PointLink key={s.id} point={p} line={s.line}>
            <circle className="plan-hit" cx={s.cx} cy={s.cy} r="15" />
            <circle className="plan-stop" cx={s.cx} cy={s.cy} r={s.isInCapsule ? 6 : 8} />
            <Label label={s.label} text={p.name} size={map.fontSize} />
          </PointLink>
        )
      })}
    </svg>
  )
}

function PointLink({ point, line, children }: { point: PlanPoint; line: LineNumber; children: ReactNode }) {
  return (
    <a
      className={`plan-point${point.isDone ? ' is-done' : ''}`}
      href={point.href}
      aria-label={point.ariaLabel}
      style={lineColors(line)}
      onMouseEnter={point.onPreview}
      onFocus={point.onPreview}
    >
      {children}
    </a>
  )
}

/** A name on one or more lines. The technical name, in brackets, steps back. */
function Label({ label, text, size }: { label: PlanLabel; text: string; size: number }) {
  const lines = wrapLabel(text, label.wrap)
  const step = size * 1.16
  const rise = label.grow === 'up' ? lines.length - 1 : label.grow === 'mid' ? (lines.length - 1) / 2 : 0
  const bracket = lines.findIndex((l) => l.startsWith('('))
  return (
    <text className="plan-label" textAnchor={label.anchor} fontSize={size}>
      {lines.map((l, i) => (
        <tspan key={l} className={bracket >= 0 && i >= bracket ? 'is-technical' : undefined} x={label.x} y={label.y + (i - rise) * step}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

/** The lines and their numbers, then the sign of an interchange. */
export function PlanLegend({ lang, lines }: { lang: Lang; lines: { line: LineNumber; name: Localized }[] }) {
  return (
    <ul className="plan-legend">
      {lines.map((l) => (
        <li key={l.line} style={lineColors(l.line)}>
          <span className="plan-dot">{l.line}</span>
          {l.name[lang]}
        </li>
      ))}
      <li>
        <span className="plan-link" aria-hidden="true" />
        {t('interchange', lang)}
      </li>
    </ul>
  )
}
