import { Fragment, useEffect, useEffectEvent, type CSSProperties, type ReactNode } from 'react'
import { t, type Lang } from '../../i18n/strings'
import { useCompact } from '../../lib/media'
import type { StageProps } from '../types'
import { attackRows, lines, names, STEP, steps, text, words } from './content'
import { roundedPath, tallMap, wideMap, type LineNumber, type MetroLayout } from './layout'

const TRAIN = 26

const lineColors = (line: LineNumber) =>
  ({ '--l': `var(--line-${line})`, '--l-ink': `var(--line-${line}-ink)`, '--on-l': `var(--on-line-${line})` }) as CSSProperties

/** Chapter 5.1: the whole course on a metro map, then two cheat sheets. Nothing to solve, nothing to click. */
export function RecapStage({ lang, stepIndex, replayToken, paused, onComplete }: StageProps) {
  const compact = useCompact()
  const finish = useEffectEvent(onComplete)
  useEffect(() => {
    if (stepIndex === STEP.words) finish()
  }, [stepIndex])
  return (
    <div className={`pipeline-stage is-plain scene-stage recap-stage${paused ? ' is-paused' : ''}`} key={`${stepIndex}/${replayToken}`}>
      <div className="scene-board recap-board">
        {stepIndex === STEP.map && <NetworkPlan lang={lang} map={compact ? tallMap : wideMap} />}
        {stepIndex === STEP.attacks && <AttackSheet lang={lang} />}
        {stepIndex === STEP.words && <WordSheet lang={lang} />}
      </div>
    </div>
  )
}

function NetworkPlan({ lang, map }: { lang: Lang; map: MetroLayout }) {
  return (
    <>
      <svg className="stage-svg scene-line plan" viewBox={map.viewBox} role="img" aria-label={text.drawing[lang]}>
        <path className="plan-river" d={map.river} />
        {map.lines.map(({ line, points, bubble }, i) => {
          const { d, length } = roundedPath(points)
          return (
            <g key={line} style={{ ...lineColors(line), '--wait': `${i * 0.35}s`, '--run': `${TRAIN - length}px` } as CSSProperties}>
              <path className="plan-line" d={d} pathLength="1" />
              <path className="plan-train" d={d} strokeDasharray={`${TRAIN} ${length * 2}`} />
              <circle className="plan-bubble" cx={bubble[0]} cy={bubble[1]} r={map.bubbleR} />
              <text className="plan-number" x={bubble[0]} y={bubble[1]} dy="0.36em" textAnchor="middle" fontSize={map.bubbleR * 1.25}>
                {line}
              </text>
            </g>
          )
        })}
        {map.stations.map((s) => (
          <g key={s.id}>
            <circle className="plan-stop" cx={s.cx} cy={s.cy} r="4.2" />
            <text className="plan-label" x={s.x} y={s.y} textAnchor={s.anchor} fontSize={map.fontSize}>
              {names[s.id][lang]}
            </text>
          </g>
        ))}
        {map.interchanges.map((c) => {
          const name = names[c.id][lang]
          const plate = name.length * map.nameSize * 0.56 + 18
          return (
            <g key={c.id}>
              <rect className="plan-capsule" x={c.x1 - 13} y={c.cy - 13} width={c.x2 - c.x1 + 26} height="26" rx="13" />
              {c.isTerminus && (
                <rect
                  className="plan-plate"
                  x={c.anchor === 'end' ? c.x + 9 - plate : c.x - 9}
                  y={c.y - map.nameSize * 1.02}
                  width={plate}
                  height={map.nameSize * 1.42}
                  rx="5"
                />
              )}
              <text
                className={`plan-name${c.isTerminus ? ' is-terminus' : ''}`}
                x={c.isTerminus ? (c.anchor === 'end' ? c.x + 9 - plate / 2 : c.x - 9 + plate / 2) : c.x}
                y={c.y}
                textAnchor={c.isTerminus ? 'middle' : c.anchor}
                fontSize={map.nameSize}
              >
                {name}
              </text>
            </g>
          )
        })}
      </svg>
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
    </>
  )
}

function SheetTitle({ children }: { children: ReactNode }) {
  return <h3 className="sheet-title">{children}</h3>
}

/** One short line per attack: it changes color where the defense takes over. */
function AttackSheet({ lang }: { lang: Lang }) {
  return (
    <>
      <SheetTitle>{steps[STEP.attacks].title[lang]}</SheetTitle>
      <div className="duel">
        <div className="duel-heads" aria-hidden="true">
          {text.heads.map((h) => (
            <span key={h.en}>{h[lang]}</span>
          ))}
        </div>
        {attackRows.map((row, i) => (
          <dl className="duel-row" key={row.attack.name.en} style={{ animationDelay: `${i * 90}ms` }}>
            {[row.attack, row.defense, row.fallback].map((cell, j) => (
              <Fragment key={text.heads[j].en}>
                <dt className="visually-hidden">{text.heads[j][lang]}</dt>
                <dd className={`duel-cell is-${['attack', 'defense', 'fallback'][j]}`}>
                  <strong>{cell.name[lang]}</strong>
                  <span>{cell.body[lang]}</span>
                </dd>
              </Fragment>
            ))}
          </dl>
        ))}
      </div>
      <p className="sheet-foot">{text.foot[lang]}</p>
    </>
  )
}

/** Meeting words on station plates. */
function WordSheet({ lang }: { lang: Lang }) {
  return (
    <>
      <SheetTitle>{steps[STEP.words].title[lang]}</SheetTitle>
      <dl className="words">
        {words.map((w, i) => (
          <div className="word" key={w.word.en} style={{ ...lineColors(w.line), animationDelay: `${i * 35}ms` }}>
            <dt>{w.word[lang]}</dt>
            <dd>{w.body[lang]}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
