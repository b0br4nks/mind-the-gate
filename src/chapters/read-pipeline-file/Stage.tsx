import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Ask } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import type { StationKey } from '../../data/stations'
import { prefersReducedMotion, useNarrowStage } from '../../lib/media'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { lineQuestions, recipe, stationName, STATIONS, STEP, stepFocus, text } from './content'

const COLOR = 'var(--line-1)'

/** The small line next to the recipe: vertical on desktop, horizontal on phones. */
const VERTICAL = { w: 190, h: 330, along: [40, 105, 170, 235, 300], cross: 40, start: 14, end: 316 }
const HORIZONTAL = { w: 520, h: 92, along: [50, 155, 260, 365, 470], cross: 30, start: 20, end: 500 }

/** "Key: value" with the key in bold, as a reader scans a form. */
function keyValue(line: string): ReactNode {
  const m = /^([^:]+?)(\s?:)(.*)$/.exec(line)
  if (!m) return line
  return (
    <>
      <span className="tok-key">{m[1]}</span>
      {m[2]}
      <span className="tok-value">{m[3]}</span>
    </>
  )
}

interface Quiz {
  q: number
  picked: number | null
  solved: boolean
}
const freshQuiz: Quiz = { q: 0, picked: null, solved: false }

export function ReadFileStage({ lang, stepIndex, replayToken, inspected, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const geo = compact ? HORIZONTAL : VERTICAL
  const lines = recipe
  const motion = useTrackMotion()

  const [active, setActive] = useState<number | null>(null)
  const [quiz, setQuiz] = useState<Quiz>(freshQuiz)
  const listRef = useRef<HTMLDivElement>(null)

  const isChallenge = stepIndex === STEP.challenge
  const scene = `${stepIndex}/${replayToken}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setActive(null)
    setQuiz(freshQuiz)
  }

  const isBlank = (i: number) => !lines[i].text.en
  const clicked = STATIONS.includes(inspected as StationKey) ? (inspected as StationKey) : null
  const focus = lines.map((l) => stepFocus(stepIndex, l))
  const firstFocus = focus.indexOf(true)
  const shown = active ?? (firstFocus >= 0 ? firstFocus : null)

  // The lit station: the hovered line's, else the clicked station, else the step's.
  const lit: StationKey | null = isChallenge
    ? null
    : active !== null
      ? (lines[active].station ?? null)
      : clicked ?? (firstFocus >= 0 ? (lines[firstFocus].station ?? null) : null)
  const litIndex = lit ? STATIONS.indexOf(lit) : -1
  const highlight = (i: number) => {
    if (isChallenge) return false
    if (active === null && clicked) return lines[i].station === clicked
    if (active !== null) return lit !== null && lines[i].station === lit
    return focus[i]
  }

  // The fill runs down the small line to the lit station (all the way on the overview).
  const target =
    stepIndex === STEP.overview && litIndex < 0
      ? geo.end - geo.start
      : litIndex >= 0
        ? geo.along[litIndex] - geo.start
        : 0
  useEffect(() => {
    // The last station sits just before the end of the line: lighting it fills the whole line.
    motion.goTo(target, { duration: 450, complete: target > 0 && (litIndex < 0 || litIndex === STATIONS.length - 1) })
  }, [motion, target, compact, litIndex])

  // Each step opens the recipe on the lines it talks about (or at the top).
  useEffect(() => {
    const box = listRef.current
    if (!box) return
    const el = firstFocus >= 0 ? box.querySelector<HTMLElement>(`[data-line="${firstFocus}"]`) : null
    box.scrollTo({ top: el ? Math.max(el.offsetTop - 12, 0) : 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [scene, firstFocus])

  // Keep the active line in view when walking the recipe with the keyboard.
  useEffect(() => {
    if (active === null) return
    listRef.current?.querySelector<HTMLElement>(`[data-line="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  // Clicking a station scrolls its first line into view.
  useEffect(() => {
    if (!clicked) return
    listRef.current
      ?.querySelector<HTMLElement>(`[data-station="${clicked}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [clicked])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    e.stopPropagation()
    const step = e.key === 'ArrowDown' ? 1 : -1
    let i = active ?? (step > 0 ? -1 : lines.length)
    do i += step
    while (i >= 0 && i < lines.length && isBlank(i))
    if (i >= 0 && i < lines.length) setActive(i)
  }

  const question = lineQuestions[quiz.q]
  const picked = quiz.picked
  const pickedRight = picked !== null && lines[picked].answers === quiz.q

  const clickLine = (i: number) => {
    if (isChallenge) {
      if (quiz.solved || pickedRight || isBlank(i)) return
      setQuiz({ ...quiz, picked: i })
      return
    }
    setActive(i)
  }

  const nextQuestion = () => {
    if (quiz.q + 1 >= lineQuestions.length) {
      setQuiz({ ...quiz, solved: true })
      onComplete()
    } else setQuiz({ q: quiz.q + 1, picked: null, solved: false })
  }

  const stateOf = (i: number): StationState =>
    i === litIndex ? 'current' : stepIndex === STEP.overview && litIndex < 0 ? 'reached' : i < litIndex ? 'reached' : 'idle'

  const path = compact ? `M ${geo.start} ${geo.cross} H ${geo.end}` : `M ${geo.cross} ${geo.start} V ${geo.end}`
  const isFirst = lines.map((l, i) => !!l.station && lines.findIndex((x) => x.station === l.station) === i)
  const explanation = shown !== null ? lines[shown].explain : undefined

  return (
    <div className="pipeline-stage is-plain">
      <div className="file-stage">
        <div className="file-pane is-plain">
          <div className="file-pane-head">
            <span className="file-pane-name">{text.recipeName[lang]}</span>
          </div>
          <div
            ref={listRef}
            className={`file-lines is-plain${isChallenge ? ' is-quiz' : ''}`}
            role="listbox"
            tabIndex={0}
            aria-label={text.fileLabel[lang]}
            aria-activedescendant={active !== null ? `fl-${active}` : undefined}
            onKeyDown={onKeyDown}
            onMouseLeave={() => !isChallenge && setActive(null)}
          >
            {lines.map((line, i) => {
              const quizState =
                isChallenge && picked === i
                  ? pickedRight
                    ? ' is-right'
                    : ' is-wrong'
                  : isChallenge && !quiz.solved && !pickedRight && !isBlank(i)
                    ? ' is-target'
                    : ''
              return (
                <div
                  key={i}
                  id={`fl-${i}`}
                  role="option"
                  aria-selected={active === i}
                  data-line={i}
                  data-station={isFirst[i] ? line.station : undefined}
                  className={`file-line${highlight(i) ? ' hl' : ''}${active === i ? ' is-active' : ''}${quizState}`}
                  onMouseEnter={() => !isChallenge && !isBlank(i) && setActive(i)}
                  onClick={() => clickLine(i)}
                >
                  <span className="file-gutter" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="file-text" style={{ paddingLeft: `${(line.indent ?? 0) * 22}px` }}>
                    {isBlank(i) ? ' ' : keyValue(line.text[lang])}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <svg
          className="mini-line"
          viewBox={`0 0 ${geo.w} ${geo.h}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={text.diagram[lang]}
        >
          <Track d={path} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} width={8} />
          {STATIONS.map((key, i) => {
            const x = compact ? geo.along[i] : geo.cross
            const y = compact ? geo.cross : geo.along[i]
            return (
              <g key={key}>
                <Station
                  x={x}
                  y={y}
                  name=""
                  ariaLabel={stationName[key][lang]}
                  color={COLOR}
                  state={stateOf(i)}
                  pressed={clicked === key}
                  onSelect={() => {
                    setActive(null)
                    onInspect(key)
                  }}
                />
                <text
                  className={`mini-name${i === litIndex ? ' is-lit' : ''}`}
                  x={compact ? x : x + 28}
                  y={compact ? y + 44 : y + 6}
                  textAnchor={compact ? 'middle' : 'start'}
                  aria-hidden="true"
                >
                  {stationName[key][lang]}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {isChallenge ? (
        <div className="console challenge" aria-live="polite">
          {quiz.solved ? (
            <div className="challenge-body">
              <p className="verdict pass">
                <Icon name="check" /> {text.solved[lang]}
              </p>
            </div>
          ) : (
            <div className="challenge-body">
              <div className="console-title">
                {text.question[lang]} {quiz.q + 1} / {lineQuestions.length}
              </div>
              <p className="challenge-prompt">{question.prompt[lang]}</p>
              {!pickedRight && <Ask>{text.clickLine[lang]}</Ask>}
              {picked !== null && (
                <p className={`verdict ${pickedRight ? 'pass' : 'block'}`}>
                  {pickedRight ? `${text.right[lang]} ${question.explain[lang]}` : `${text.wrong[lang]} ${question.hint[lang]}`}
                </p>
              )}
              {pickedRight && (
                <button className="btn primary is-cta" onClick={nextQuestion}>
                  {quiz.q + 1 < lineQuestions.length ? text.nextQuestion[lang] : text.finish[lang]}
                  <Icon name="right" size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="card-panes">
          <InfoCard
            title={shown !== null ? `${text.line[lang]} ${shown + 1}` : text.recipeName[lang]}
            chip={lit ? <span className="chip chip-line">{stationName[lit][lang]}</span> : undefined}
          >
            <p aria-live="polite" key={shown ?? -1}>
              {shown === null ? text.hover[lang] : explanation ? explanation[lang] : text.blank[lang]}
            </p>
          </InfoCard>
        </div>
      )}
    </div>
  )
}
