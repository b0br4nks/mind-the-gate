import type { KeyboardEvent } from 'react'
import { network, type MetroLine } from '../data/network'
import { t, type Lang } from '../i18n/strings'
import { navigate } from '../lib/router'

const SPACING = 128
const ROW_GAP = 160
const FIRST_ROW_Y = 90

/** Where each line sits on the map: its row, first station x, and direction. */
const layout: { x: number; dir: 1 | -1 }[] = [
  { x: 100, dir: 1 },
  { x: 1000, dir: -1 },
  { x: 100, dir: 1 },
  { x: 1000, dir: -1 },
  { x: 360, dir: 1 },
]

interface PlacedStation {
  x: number
  y: number
}

function stationsOf(lineIndex: number, line: MetroLine): PlacedStation[] {
  const { x, dir } = layout[lineIndex]
  const y = FIRST_ROW_Y + lineIndex * ROW_GAP
  return line.chapters.map((_, i) => ({ x: x + dir * i * SPACING, y }))
}

/** Split a label into short lines so it fits under a station. */
function wrap(text: string, max = 16): string[] {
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

export function MetroMap({ lang }: { lang: Lang }) {
  const placed = network.map((line, i) => stationsOf(i, line))

  const open = (chapterId: string, available: boolean) => {
    if (available) navigate({ lang, chapterId })
  }

  const onKey = (e: KeyboardEvent, chapterId: string, available: boolean) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      open(chapterId, available)
    }
  }

  const terminus = placed[4][0]

  return (
    <svg
      className="map-svg"
      viewBox="0 0 1100 800"
      role="img"
      aria-label={t('mapTitle', lang)}
    >
      {/* Transfers between consecutive lines */}
      {network.slice(0, -1).map((line, i) => {
        const from = placed[i][placed[i].length - 1]
        const to = placed[i + 1][0]
        const c1 = from.x + layout[i].dir * 120
        const c2 = to.x - layout[i + 1].dir * 120
        return (
          <path
            key={`transfer-${line.number}`}
            d={`M${from.x} ${from.y} C${c1} ${from.y}, ${c2} ${to.y}, ${to.x} ${to.y}`}
            fill="none"
            stroke="var(--track)"
            strokeWidth="6"
            strokeDasharray="2 10"
            strokeLinecap="round"
          />
        )
      })}

      {/* Terminus link */}
      <line
        x1={terminus.x}
        y1={terminus.y}
        x2={terminus.x + 150}
        y2={terminus.y}
        stroke="var(--line-5)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <g transform={`translate(${terminus.x + 150} ${terminus.y})`}>
        <rect x="0" y="-22" width="150" height="44" rx="22" fill="var(--text)" />
        <text x="75" y="6" textAnchor="middle" fill="var(--bg)" fontSize="17" fontWeight="700">
          PROD
        </text>
      </g>

      {network.map((line, i) => {
        const stations = placed[i]
        const first = stations[0]
        const last = stations[stations.length - 1]
        const { dir } = layout[i]
        return (
          <g key={line.number}>
            <line
              x1={first.x}
              y1={first.y}
              x2={last.x}
              y2={last.y}
              stroke={line.color}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <g transform={`translate(${first.x - dir * 4} ${first.y - 40})`}>
              <rect
                x={dir === 1 ? -14 : -34}
                y="-15"
                width="48"
                height="22"
                rx="11"
                fill={line.color}
              />
              <text
                x={dir === 1 ? 10 : -10}
                y="1"
                textAnchor="middle"
                fill="#fff"
                fontSize="13"
                fontWeight="700"
              >
                {`L${line.number}`}
              </text>
              <text
                x={dir === 1 ? 44 : -44}
                y="1"
                textAnchor={dir === 1 ? 'start' : 'end'}
                fill="var(--text)"
                fontSize="15"
                fontWeight="700"
              >
                {line.name[lang]}
              </text>
            </g>

            {line.chapters.map((chapter, j) => {
              const { x, y } = stations[j]
              const label = wrap(chapter.title[lang])
              return (
                <g
                  key={chapter.id}
                  className={`station${chapter.available ? '' : ' soon'}`}
                  role="link"
                  tabIndex={chapter.available ? 0 : -1}
                  aria-disabled={!chapter.available}
                  aria-label={`${chapter.id.replace('-', '.')} ${chapter.title[lang]}`}
                  onClick={() => open(chapter.id, chapter.available)}
                  onKeyDown={(e) => onKey(e, chapter.id, chapter.available)}
                >
                  <circle
                    className="ring"
                    cx={x}
                    cy={y}
                    r="12"
                    fill="var(--station-fill)"
                    stroke={chapter.available ? line.color : 'var(--track)'}
                    strokeWidth="5"
                  />
                  {chapter.available && <circle cx={x} cy={y} r="4.5" fill={line.color} />}
                  {label.map((part, k) => (
                    <text
                      key={k}
                      x={x}
                      y={y + 36 + k * 16}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight={chapter.available ? 700 : 500}
                      fill={chapter.available ? 'var(--text)' : 'var(--text-muted)'}
                    >
                      {part}
                    </text>
                  ))}
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
