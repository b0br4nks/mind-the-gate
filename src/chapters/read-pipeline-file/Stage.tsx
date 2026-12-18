import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Ask } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFile, pipelineFileName, stacks, type StationKey } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { prefersReducedMotion, useCompact } from '../../lib/media'
import { CI_SYSTEMS, ciStore, useCi, useStack } from '../../lib/prefs'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { explain, keyOf, lineQuestions, stationName, STATIONS, STEP, stepFocus, text } from './content'

const COLOR = 'var(--line-1)'
const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

/** The small line next to the file: vertical on desktop, horizontal on phones. */
const VERTICAL = { w: 190, h: 330, along: [40, 105, 170, 235, 300], cross: 40, start: 14, end: 316 }
const HORIZONTAL = { w: 520, h: 92, along: [50, 155, 260, 365, 470], cross: 30, start: 20, end: 500 }

const YAML_KEY = /^(\s*(?:- )?)([A-Za-z_$][\w.-]*)(:)(.*)$/
function yaml(line: string): ReactNode {
  const m = YAML_KEY.exec(line)
  if (!m) return line
  return (
    <>
      {m[1]}
      <span className="tok-key">{m[2]}</span>
      {m[3]}
      <span className="tok-value">{m[4]}</span>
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
  const compact = useCompact()
  const geo = compact ? HORIZONTAL : VERTICAL
  const stack = useStack()
  const ci = useCi()
  const lines = useMemo(() => pipelineFile(stack, ci), [stack, ci])
  const motion = useTrackMotion()

  const [rawActive, setActive] = useState<number | null>(null)
  const [quiz, setQuiz] = useState<Quiz>(freshQuiz)
  const listRef = useRef<HTMLDivElement>(null)

  const isChallenge = stepIndex === STEP.challenge
  const scene = `${stepIndex}/${replayToken}/${stack}/${ci}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setActive(null)
    setQuiz(freshQuiz)
  }

  // Indexes from a previous file (other syntax or stack) are dropped until the reset above lands.
  const active = prevScene === scene && rawActive !== null && rawActive < lines.length ? rawActive : null
  const picked = prevScene === scene && quiz.picked !== null && quiz.picked < lines.length ? quiz.picked : null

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

  // Each step opens the file on the lines it talks about (or at the top).
  useEffect(() => {
    const box = listRef.current
    if (!box) return
    const el = firstFocus >= 0 ? box.querySelector<HTMLElement>(`[data-line="${firstFocus}"]`) : null
    box.scrollTo({ top: el ? Math.max(el.offsetTop - 12, 0) : 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [scene, firstFocus])

  // Keep the active line in view when walking the file with the keyboard.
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
  }, [clicked, lines])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    e.stopPropagation()
    const step = e.key === 'ArrowDown' ? 1 : -1
    let i = active ?? (step > 0 ? -1 : lines.length)
    do i += step
    while (i >= 0 && i < lines.length && !lines[i].text.trim())
    if (i >= 0 && i < lines.length) setActive(i)
  }

  const question = lineQuestions[quiz.q]
  const testCommand = stacks[stack].runs.test.commands[0]
  const isRight = (i: number) => question.match(lines[i], ci, testCommand)
  const pickedRight = picked !== null && isRight(picked)

  const clickLine = (i: number) => {
    if (isChallenge) {
      if (quiz.solved || pickedRight || !lines[i].text.trim()) return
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

  const explanation = shown !== null ? explain(lines[shown].text, ci) : null
  const path = compact
    ? `M ${geo.start} ${geo.cross} H ${geo.end}`
    : `M ${geo.cross} ${geo.start} V ${geo.end}`
  const isFirst = lines.map((l, i) => !!l.station && lines.findIndex((x) => x.station === l.station) === i)

  return (
    <div className="pipeline-stage">
      <div className="file-stage">
        <div className="file-pane">
          <div className="file-pane-head">
            <span className="file-pane-name">{pipelineFileName[ci]}</span>
            <Tabs label={t('ciSyntax', lang)} value={ci} options={ciOptions} onChange={ciStore.set} />
          </div>
          <div
            ref={listRef}
            className={`file-lines${isChallenge ? ' is-quiz' : ''}`}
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
                  : isChallenge && !quiz.solved && !pickedRight && line.text.trim()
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
                  onMouseEnter={() => !isChallenge && line.text.trim() && setActive(i)}
                  onClick={() => clickLine(i)}
                >
                  <span className="file-gutter" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="file-text">{yaml(line.text) || ' '}</span>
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
              <button className="btn" onClick={() => setQuiz(freshQuiz)}>
                {text.restart[lang]}
              </button>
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
                  {pickedRight
                    ? `${text.right[lang]} ${question.explain[lang]}`
                    : `${text.wrong[lang]} ${question.hint[lang]}`}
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
        <div className="console">
          <div className="console-head">
            <Icon name="steps" size={16} />
            {shown !== null ? (
              <span>
                {text.line[lang]} {shown + 1} · <strong className="line-key">{keyOf(lines[shown].text, ci)}</strong>
              </span>
            ) : (
              <span>{pipelineFileName[ci]}</span>
            )}
            {lit && <span className="chip chip-line">{stationName[lit][lang]}</span>}
          </div>
          <div className="console-body" aria-live="polite">
            <p className="explain" key={`${shown}-${ci}`}>
              {shown === null
                ? text.hover[lang]
                : explanation
                  ? explanation[lang]
                  : text.blank[lang]}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
