import type { KeyboardEvent } from 'react'
import { network, type Chapter } from '../data/network'
import { t, type Lang } from '../i18n/strings'
import { useProgress } from '../lib/progress'
import { navigate } from '../lib/router'

type Side = 'below' | 'above' | 'right' | 'left'
type Pt = [number, number]

interface PlacedStation {
  x: number
  y: number
  side: Side
}

interface PlacedLine {
  /** Polyline with 45 degree bends, drawn in the line color. */
  path: Pt[]
  stations: PlacedStation[]
  badge: { x: number; y: number }
}

interface Layout {
  /** viewBox origin, so the drawing can be cropped to its content. */
  minX: number
  minY: number
  width: number
  height: number
  lines: PlacedLine[]
  /** Chapters on different lines linked by a walkway, like a metro correspondence. */
  interchanges: [string, string][]
  hub: { x: number; y: number; w: number; h: number }
  /** Dashed walking links (phone layout only). */
  walks: string[]
  river: string | null
  legend: boolean
  wrap: number
}

const st = (x: number, y: number, side: Side): PlacedStation => ({ x, y, side })

/**
 * Desktop network: lines run in several directions and converge on the PROD
 * terminus. Line 3 (attacks) ends where line 4 (defenses) starts.
 */
function metroLayout(): Layout {
  return {
    minX: 10,
    minY: 82,
    width: 1160,
    height: 638,
    lines: [
      {
        path: [[90, 110], [470, 110], [690, 330], [880, 330]],
        stations: [st(90, 110, 'below'), st(200, 110, 'below'), st(310, 110, 'below'), st(420, 110, 'below'), st(540, 180, 'right'), st(620, 260, 'right')],
        badge: { x: 40, y: 110 },
      },
      {
        path: [[90, 380], [880, 380]],
        stations: [90, 190, 290, 390, 490, 590, 690, 790].map((x) => st(x, 380, x === 490 ? 'above' : 'below')),
        badge: { x: 40, y: 380 },
      },
      {
        path: [[490, 460], [490, 550], [540, 600], [730, 600]],
        stations: [st(490, 460, 'right'), st(490, 530, 'right'), st(610, 600, 'below'), st(730, 600, 'right')],
        badge: { x: 440, y: 530 },
      },
      {
        path: [[730, 660], [900, 660], [960, 600], [960, 450]],
        stations: [st(730, 660, 'below'), st(840, 660, 'below'), st(960, 580, 'right'), st(960, 510, 'right')],
        badge: { x: 680, y: 660 },
      },
      {
        path: [[1010, 375], [1100, 375]],
        stations: [st(1100, 375, 'below')],
        badge: { x: 1100, y: 335 },
      },
    ],
    interchanges: [
      ['2-5', '3-1'],
      ['3-4', '4-1'],
    ],
    hub: { x: 880, y: 300, w: 130, h: 150 },
    walks: [],
    river: 'M -20 488 C 170 452, 300 528, 440 500 S 660 462, 800 520 S 1040 566, 1200 540',
    legend: true,
    wrap: 14,
  }
}

/** Phone network: one column, lines follow each other down to PROD. */
function columnLayout(): Layout {
  const x = 36
  let y = 40
  const lines: PlacedLine[] = []
  for (const line of network) {
    const stations = line.chapters.map((_, j) => st(x, y + 46 + j * 52, 'right'))
    lines.push({ path: [[x, stations[0].y], [x, stations[stations.length - 1].y]], stations, badge: { x: 40, y } })
    y += 46 + (line.chapters.length - 1) * 52 + 76
  }
  const last = lines[4]
  const lastY = last.stations[0].y
  last.path = [[x, lastY], [x, lastY + 48]]
  const walks = lines.slice(0, -1).map((line, i) => {
    const from = line.stations[line.stations.length - 1]
    const to = lines[i + 1].stations[0]
    return `M${from.x} ${from.y} L${to.x} ${to.y}`
  })
  return {
    minX: 0,
    minY: 0,
    width: 360,
    height: lastY + 110,
    lines,
    interchanges: [],
    hub: { x: x - 20, y: lastY + 48, w: 120, h: 44 },
    walks,
    river: null,
    legend: false,
    wrap: 30,
  }
}

/** Split a label into short lines so it fits next to a station. */
function wrap(text: string, max: number): string[] {
  const lines: string[] = []
  let current = ''
  for (const word of text.split(' ')) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length > max && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) lines.push(current)
  return lines
}

const LINE_H = 15

function labelPlacement(s: PlacedStation, count: number, k: number) {
  switch (s.side) {
    case 'below':
      return { x: s.x, y: s.y + 30 + k * LINE_H, anchor: 'middle' as const }
    case 'above':
      return { x: s.x, y: s.y - 22 - (count - 1 - k) * LINE_H, anchor: 'middle' as const }
    case 'right':
      return { x: s.x + 22, y: s.y + 5 + k * LINE_H - ((count - 1) * LINE_H) / 2, anchor: 'start' as const }
    case 'left':
      return { x: s.x - 22, y: s.y + 5 + k * LINE_H - ((count - 1) * LINE_H) / 2, anchor: 'end' as const }
  }
}

interface Props {
  lang: Lang
  orientation: 'horizontal' | 'vertical'
  onPreview?: (chapterId: string | null) => void
}

export function MetroMap({ lang, orientation, onPreview }: Props) {
  const progress = useProgress()
  const L = orientation === 'vertical' ? columnLayout() : metroLayout()

  const where = new Map<string, PlacedStation>()
  network.forEach((line, i) => line.chapters.forEach((c, j) => where.set(c.id, L.lines[i].stations[j])))
  const interchangeIds = new Set(L.interchanges.flat())

  const open = (chapter: Chapter) => {
    if (chapter.available) navigate({ lang, chapterId: chapter.id })
  }
  const onKey = (e: KeyboardEvent, chapter: Chapter) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      open(chapter)
    }
  }

  const { hub } = L

  return (
    <svg
      className={`map-svg${orientation === 'vertical' ? ' is-vertical' : ''}`}
      viewBox={`${L.minX} ${L.minY} ${L.width} ${L.height}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={t('mapTitle', lang)}
      onMouseLeave={() => onPreview?.(null)}
    >
      {L.river && <path className="map-river" d={L.river} />}

      {L.walks.map((d) => (
        <path key={d} d={d} className="map-walk" />
      ))}

      {network.map((line, i) => (
        <polyline
          key={line.number}
          points={L.lines[i].path.map((p) => p.join(',')).join(' ')}
          fill="none"
          stroke={line.color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Correspondences: a walkway between two stations of different lines. */}
      {L.interchanges.map(([a, b]) => {
        const p = where.get(a)
        const q = where.get(b)
        if (!p || !q) return null
        return (
          <g key={`${a}-${b}`} aria-hidden="true">
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="map-walkway-outer" />
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="map-walkway-inner" />
          </g>
        )
      })}

      <g className="map-hub" aria-hidden="true">
        <rect x={hub.x} y={hub.y} width={hub.w} height={hub.h} rx={Math.min(24, hub.h / 2)} />
        <text
          x={hub.x + hub.w / 2}
          y={hub.y + hub.h / 2 + (hub.h > 60 ? 4 : 6)}
          textAnchor="middle"
          className="map-hub-label"
          fontSize={hub.h > 60 ? 26 : 17}
        >
          PROD
        </text>
        {hub.h > 60 && (
          <text x={hub.x + hub.w / 2} y={hub.y + hub.h / 2 + 24} textAnchor="middle" className="map-hub-sub">
            terminus
          </text>
        )}
      </g>

      {network.map((line, i) => {
        const placed = L.lines[i]
        return (
          <g key={line.number}>
            <g transform={`translate(${placed.badge.x} ${placed.badge.y})`} aria-hidden="true">
              <rect x="-20" y="-12" width="40" height="24" rx="12" fill={line.color} />
              <text x="0" y="5" textAnchor="middle" fill={line.onColor} fontSize="13" fontWeight="800">
                {`L${line.number}`}
              </text>
              {orientation === 'vertical' && (
                <text x="30" y="5" fill="var(--text)" fontSize="15" fontWeight="700" className="map-label">
                  {line.name[lang]}
                </text>
              )}
            </g>

            {line.chapters.map((chapter, j) => {
              const s = placed.stations[j]
              const done = progress[chapter.id]?.done
              const isInterchange = interchangeIds.has(chapter.id)
              const sideways = s.side === 'right' || s.side === 'left'
              const label = wrap(chapter.title[lang], sideways && orientation === 'horizontal' ? 18 : L.wrap)
              return (
                <g
                  key={chapter.id}
                  className={`station map-station${chapter.available ? '' : ' soon'}`}
                  role="link"
                  tabIndex={chapter.available ? 0 : -1}
                  aria-disabled={!chapter.available}
                  aria-label={`${chapter.id.replace('-', '.')} ${chapter.title[lang]}`}
                  onClick={() => open(chapter)}
                  onKeyDown={(e) => onKey(e, chapter)}
                  onMouseEnter={() => onPreview?.(chapter.id)}
                  onFocus={() => onPreview?.(chapter.id)}
                >
                  <circle className="station-halo" cx={s.x} cy={s.y} r="24" style={{ fill: line.color }} />
                  <circle
                    className="ring"
                    cx={s.x}
                    cy={s.y}
                    r={isInterchange ? 13 : 11}
                    fill={done ? line.color : 'var(--station-fill)'}
                    stroke={isInterchange ? 'var(--text)' : chapter.available ? line.color : 'var(--track-strong)'}
                    strokeWidth={isInterchange ? 4 : 5}
                  />
                  {chapter.available && !done && <circle cx={s.x} cy={s.y} r="4.5" fill={line.color} />}
                  {label.map((part, k) => {
                    const pos = labelPlacement(s, label.length, k)
                    return (
                      <text
                        key={k}
                        className="map-label"
                        x={pos.x}
                        y={pos.y}
                        textAnchor={pos.anchor}
                        fontSize={orientation === 'vertical' ? 15 : 13}
                        fontWeight={chapter.available ? 700 : 500}
                        fill={chapter.available ? 'var(--text)' : 'var(--text-muted)'}
                      >
                        {part}
                      </text>
                    )
                  })}
                </g>
              )
            })}
          </g>
        )
      })}

      {L.legend && (
        <g className="map-legend" transform="translate(40 488)" aria-hidden="true">
          <rect x="0" y="0" width="280" height="190" rx="14" />
          {network.map((line, i) => (
            <g key={line.number} transform={`translate(18 ${28 + i * 28})`}>
              <rect x="0" y="-11" width="34" height="22" rx="11" fill={line.color} />
              <text x="17" y="5" textAnchor="middle" fill={line.onColor} fontSize="12" fontWeight="800">
                {`L${line.number}`}
              </text>
              <text x="46" y="5" fontSize="14" fontWeight="600" fill="var(--text)">
                {line.name[lang]}
              </text>
            </g>
          ))}
          <g transform="translate(18 170)">
            <line x1="6" y1="0" x2="28" y2="0" className="map-walkway-outer" />
            <line x1="6" y1="0" x2="28" y2="0" className="map-walkway-inner" />
            <circle cx="6" cy="0" r="6" fill="var(--station-fill)" stroke="var(--text)" strokeWidth="2.5" />
            <circle cx="28" cy="0" r="6" fill="var(--station-fill)" stroke="var(--text)" strokeWidth="2.5" />
            <text x="46" y="5" fontSize="13" fill="var(--text-muted)">
              {t('interchange', lang)}
            </text>
          </g>
        </g>
      )}
    </svg>
  )
}
