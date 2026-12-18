import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { Tabs } from '../../components/ui/Tabs'
import { useCompact } from '../../lib/media'
import { useStack } from '../../lib/prefs'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  bugLine,
  CHECKS,
  checks,
  PROBLEMS,
  problems,
  spots,
  STEP,
  text,
  type CheckKey,
  type ProblemKey,
  type SpotKey,
} from './content'

const COLOR = 'var(--line-2)'
const LAST = spots.length - 1

/** One line, five stations, and under each station a zone for cost bars or detection tags. */
const WIDE = { w: 820, h: 280, y: 74, x0: 40, xs: [120, 270, 420, 570, 720], font: 18, roles: true, scale: 0.85, base: 262, barMax: 84, barW: 64, tagW: 96 }
const NARROW = { w: 540, h: 270, y: 70, x0: 18, xs: [66, 168, 270, 372, 474], font: 15, roles: false, scale: 0.6, base: 254, barMax: 110, barW: 46, tagW: 84 }

interface Challenge {
  selected: CheckKey | null
  placed: Partial<Record<CheckKey, SpotKey>>
  feedback: { tone: 'pass' | 'block'; text: string } | null
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const freshChallenge: Challenge = { selected: null, placed: {}, feedback: null }

export function WhereSecurityFitsStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const stack = useStack()
  const motion = useTrackMotion()
  const dist = (i: number) => g.xs[i] - g.x0

  const [caught, setCaught] = useState<number | null>(null)
  const [moving, setMoving] = useState(false)
  const [tried, setTried] = useState<number[]>([])
  const [problem, setProblem] = useState<ProblemKey>('secret')
  const [ch, setCh] = useState<Challenge>(freshChallenge)
  const runId = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setCaught(null)
    setMoving(false)
    setTried([])
    setCh(freshChallenge)
  }

  const startScene = useEffectEvent(() => {
    ++runId.current
    motion.set(0)
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  const isCatch = stepIndex === STEP.catch
  const isVisible = stepIndex === STEP.visible
  const isChallenge = stepIndex === STEP.challenge
  const solved = CHECKS.every((c) => ch.placed[c])

  /** Catch step: the train carries the bug to station i, where it is stopped. */
  async function catchAt(i: number) {
    const id = ++runId.current
    setCaught(null)
    setMoving(true)
    motion.set(0)
    if (!(await motion.goTo(dist(i))) || id !== runId.current) return
    setMoving(false)
    setCaught(i)
    setTried((t) => (t.includes(i) ? t : [...t, i]))
  }

  /** Challenge: drop the selected check on a station and say why it fits or not. */
  function place(spot: SpotKey) {
    const key = ch.selected
    if (!key || solved) return
    const check = checks.find((c) => c.key === key)!
    if (check.right.includes(spot)) {
      const placed = { ...ch.placed, [key]: spot }
      const next = CHECKS.find((c) => !placed[c]) ?? null
      setCh({ selected: next, placed, feedback: { tone: 'pass', text: check.right_why[lang] } })
      if (CHECKS.every((c) => placed[c])) onComplete()
    } else {
      setCh({ ...ch, feedback: { tone: 'block', text: check.wrong[spot]?.[lang] ?? '' } })
    }
  }

  const onStation = (i: number) => {
    const key = spots[i].key
    onInspect(key)
    if (isCatch && !moving) catchAt(i)
    else if (isChallenge) place(key)
  }

  const shown = problems.find((p) => p.key === problem)!
  const firstSeen = spots.findIndex((s) => shown.seenBy[s.key])

  const stateOf = (i: number): StationState => {
    const key = spots[i].key
    if (isCatch) return caught === i ? 'blocked' : caught !== null && i < caught ? 'reached' : 'idle'
    if (isVisible) return i === firstSeen ? 'current' : shown.seenBy[key] ? 'reached' : 'idle'
    if (isChallenge) return Object.values(ch.placed).includes(key) ? 'reached' : 'idle'
    return 'idle'
  }

  const spot = caught !== null ? spots[caught] : null
  const sep = lang === 'fr' ? ' : ' : ': '
  const bug = bugLine[stack]

  return (
    <div className="pipeline-stage">
      {isVisible && (
        <div className="stage-actions">
          <Tabs
            label={text.problem[lang]}
            value={problem}
            options={PROBLEMS.map((p) => {
              const def = problems.find((x) => x.key === p)!
              return { value: p, label: (compact ? def.short : def.name)[lang] }
            })}
            onChange={setProblem}
          />
        </div>
      )}
      {isChallenge && !solved && (
        <div className="stage-actions">
          <span className="toolbar-cue">
            <Cue active={!ch.selected} />
            <span className="toolbar-label">{text.pickCheck[lang]}</span>
          </span>
          <div className="token-row" role="group" aria-label={text.pickCheck[lang]}>
            {CHECKS.filter((c) => !ch.placed[c]).map((c) => (
              <button
                key={c}
                type="button"
                className="btn token"
                aria-pressed={ch.selected === c}
                onClick={() => setCh({ ...ch, selected: c, feedback: null })}
              >
                <span className="label-long">{checks.find((x) => x.key === c)!.name[lang]}</span>
                <span className="label-short">{capitalize(checks.find((x) => x.key === c)!.short)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={spots.map((s) => s.name[lang]).join(', ')}
      >
        <Track d={`M ${g.x0} ${g.y} H ${g.xs[LAST]}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />

        {spots.map((s, i) => {
          const x = g.xs[i]
          const level = s.cost.level
          const h = (level / 5) * g.barMax
          const isTried = tried.includes(i)
          const tag = isVisible ? shown.seenBy[s.key] : null
          const placedHere = isChallenge ? CHECKS.filter((c) => ch.placed[c] === s.key) : []
          return (
            <g key={s.key}>
              <Station
                x={x}
                y={g.y}
                name={s.name[lang]}
                role={g.roles ? s.role[lang] : undefined}
                fontSize={g.font}
                color={COLOR}
                state={stateOf(i)}
                pressed={inspected === s.key}
                target={(isChallenge && !solved && !!ch.selected) || (isCatch && !moving && !tried.includes(i))}
                onSelect={() => onStation(i)}
              />

              {(stepIndex === STEP.intro || isCatch) && (
                <g className={`cost-bar${isTried ? ' is-tried' : ''}${caught === i ? ' is-current' : ''}`} aria-hidden="true">
                  {!isTried && (
                    <rect
                      className="cost-bar-slot"
                      x={x - g.barW / 2}
                      y={g.base - g.barMax}
                      width={g.barW}
                      height={g.barMax}
                      rx="6"
                    />
                  )}
                  {isTried && (
                    <>
                      <rect className="cost-bar-fill" x={x - g.barW / 2} y={g.base - h} width={g.barW} height={h} rx="6" />
                      <text className="cost-bar-label" x={x} y={g.base - h - 8} textAnchor="middle">
                        {s.cost.time[lang]}
                      </text>
                    </>
                  )}
                  {!isTried && (
                    <text className="cost-bar-mark" x={x} y={g.base - g.barMax / 2 + 6} textAnchor="middle">
                      ?
                    </text>
                  )}
                </g>
              )}

              {isVisible && (
                <g className={`seen-tag${tag ? ' is-seen' : ''}`} aria-hidden="true" key={`${problem}-${s.key}`}>
                  <rect x={x - g.tagW / 2} y={g.base - 64} width={g.tagW} height="34" rx="17" />
                  <text x={x} y={g.base - 42} textAnchor="middle">
                    {tag ?? text.notSeen[lang]}
                  </text>
                </g>
              )}

              {placedHere.map((c, k) => (
                <g className="seen-tag is-placed" aria-hidden="true" key={c}>
                  <rect x={x - g.tagW / 2} y={g.base - 64 - k * 40} width={g.tagW} height="34" rx="17" />
                  <text x={x} y={g.base - 42 - k * 40} textAnchor="middle">
                    {checks.find((x) => x.key === c)!.short}
                  </text>
                </g>
              ))}
            </g>
          )
        })}

        <Train
          bindRef={motion.bindTrain}
          label="SQLi"
          color={COLOR}
          tone={caught !== null && isCatch ? 'block' : 'line'}
          scale={g.scale}
        />
      </svg>

      {isChallenge ? (
        <div className="console challenge">
          <div className="challenge-body">
            {solved ? (
              <>
                <p className="verdict pass">
                  <Icon name="check" /> {text.solved[lang]}
                </p>
                <button className="btn" onClick={() => setCh(freshChallenge)}>
                  {text.restart[lang]}
                </button>
              </>
            ) : (
              <>
                <Ask step={1} done={!!ch.selected}>
                  {text.pickFirst[lang]}
                </Ask>
                <Ask step={2} active={!!ch.selected}>
                  {text.placeIt[lang]}
                </Ask>
                {ch.feedback && (
                  <p className={`verdict ${ch.feedback.tone}`} aria-live="polite">
                    {ch.feedback.text}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="console">
          <div className="console-head">
            <Icon name="terminal" size={16} />
            <span>{bug.file}</span>
            {isCatch && spot && <span className="chip chip-block">{spot.name[lang]}</span>}
          </div>
          <div className="console-body" aria-live="polite">
            <pre key={scene}>
              {stepIndex === STEP.intro && (
                <>
                  <span className="log-line log-cmd">$ git diff</span>
                  <span className="log-line log-fail">+ {bug.line}</span>
                  <span className="log-line log-muted"># {text.qComment[lang]}</span>
                </>
              )}
              {isCatch && !spot && <span className="log-line log-muted">{moving ? '…' : text.catchHint[lang]}</span>}
              {isCatch && spot && (
                <>
                  <span className="log-line log-fail">
                    {text.caughtAt[lang]} {spot.name[lang]} · {text.time[lang]}
                    {sep}
                    {spot.cost.time[lang]} · {text.who[lang]}
                    {sep}
                    {spot.cost.who[lang]}
                  </span>
                  <span className="log-line log-cmd">{spot.cost.story[lang]}</span>
                  <span className="log-line log-warn">
                    {text.impact[lang]}
                    {sep}
                    {spot.cost.impact[lang]}
                  </span>
                  {tried.length === spots.length && <span className="log-line log-ok">{text.allTried[lang]}</span>}
                </>
              )}
              {isVisible && <span className="log-line log-cmd">{shown.explain[lang]}</span>}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
