import { Fragment, useEffect, useEffectEvent, type CSSProperties, type ReactNode } from 'react'
import { NetworkPlan, PlanLegend } from '../../components/metro/NetworkPlan'
import type { LineNumber } from '../../components/metro/plan'
import type { Lang } from '../../i18n/strings'
import { useMediaQuery } from '../../lib/media'
import { buildHash } from '../../lib/router'
import type { StageProps } from '../types'
import { attackRows, lines, points, STEP, steps, text, words } from './content'
import { tallMap, wideMap } from './layout'

const lineColors = (line: LineNumber) =>
  ({ '--l': `var(--line-${line})`, '--l-ink': `var(--line-${line}-ink)`, '--on-l': `var(--on-line-${line})` }) as CSSProperties

/** Chapter 5.1: the whole course on a metro map, then two cheat sheets. Nothing to solve. */
export function RecapStage({ lang, stepIndex, replayToken, paused, onComplete }: StageProps) {
  // Between two side panels the stage is as narrow as a phone: the tall map stays readable there.
  const isNarrow = useMediaQuery('(max-width: 1199px)')
  const finish = useEffectEvent(onComplete)
  useEffect(() => {
    if (stepIndex === STEP.words) finish()
  }, [stepIndex])
  return (
    <div className={`pipeline-stage is-plain scene-stage recap-stage${paused ? ' is-paused' : ''}`} key={`${stepIndex}/${replayToken}`}>
      <div className="scene-board recap-board">
        {stepIndex === STEP.map && <CourseMap lang={lang} isTall={isNarrow} />}
        {stepIndex === STEP.attacks && <AttackSheet lang={lang} />}
        {stepIndex === STEP.words && <WordSheet lang={lang} />}
      </div>
    </div>
  )
}

/** Every point of the map opens the chapter that teaches it. */
function CourseMap({ lang, isTall }: { lang: Lang; isTall: boolean }) {
  return (
    <>
      <NetworkPlan
        map={isTall ? tallMap : wideMap}
        ariaLabel={text.drawing[lang]}
        isLooping
        point={(id) => {
          const { name, chapterId } = points[id]
          return {
            name: name[lang],
            href: buildHash({ lang, chapterId }),
            ariaLabel: `${name[lang]}, ${text.review[lang]} ${chapterId.replace('-', '.')}`,
          }
        }}
      />
      <PlanLegend lang={lang} lines={lines} />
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
