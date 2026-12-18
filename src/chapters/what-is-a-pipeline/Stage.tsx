import { useEffect, useRef, useState } from 'react'
import { Gate } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { stacks, type LogLine, type StationKey } from '../../data/stacks'
import { useCompact } from '../../lib/media'
import { useStack } from '../../lib/prefs'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { CHALLENGE, PLAYGROUND, questions, stationOfStep, stations, text } from './content'

const COLOR = 'var(--line-1)'

/** Two drawings of the same line: wide for desktop, tighter with staggered labels for phones. */
const WIDE = { w: 880, h: 250, y: 140, x0: 40, xs: [165, 290, 415, 540, 665], prod: 780, font: 19, roles: true, stagger: 0, scale: 1, gate: 26 }
const NARROW = { w: 600, h: 230, y: 118, x0: 30, xs: [112, 196, 280, 364, 448], prod: 512, font: 16, roles: false, stagger: 20, scale: 0.7, gate: 14 }

/** Distance along the track from the depot to station i (-1 is the depot). */
const distance = (g: typeof WIDE, i: number) => (i < 0 ? 0 : g.xs[i] - g.x0)

/** Where the train docks at the terminus: its nose just touches the PROD platform. */
const dockX = (g: typeof WIDE) => g.prod - 8 - 38 * g.scale
const LAST = stations.length - 1

type Sim = 'idle' | 'running' | 'passed' | 'blocked'

interface ChallengeState {
  q: number
  picked: StationKey | null
  solved: boolean
}

const freshChallenge: ChallengeState = { q: 0, picked: null, solved: false }

export function PipelineStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const stack = useStack()
  const motion = useTrackMotion()

  const station = stationOfStep(stepIndex)
  const at = station ? stations.indexOf(station) : -1
  const isPlayground = stepIndex === PLAYGROUND
  const isChallenge = stepIndex === CHALLENGE
  const dist = (i: number) => distance(g, i)

  const [reached, setReached] = useState(-1)
  const [arrived, setArrived] = useState(false)
  const [sim, setSim] = useState<Sim>('idle')
  const [simLog, setSimLog] = useState<LogLine[]>([])
  const [breakTest, setBreakTest] = useState(false)
  const [challenge, setChallenge] = useState<ChallengeState>(freshChallenge)

  const reachedRef = useRef(-1)
  const runId = useRef(0)
  const lastReplay = useRef(replayToken)
  const logBox = useRef<HTMLDivElement>(null)

  // Reset per-step state when the step, a replay or the geometry changes (derived during render).
  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setArrived(false)
    setSim('idle')
    setSimLog([])
    setChallenge(freshChallenge)
  }

  // Stations light up the moment the train reaches them, frame-accurate.
  useEffect(() => {
    motion.setOnFrame((d) => {
      // Index stations.length means the train is docked at PROD.
      const n = [...g.xs, dockX(g)].filter((x) => x - g.x0 <= d + 1).length - 1
      if (n !== reachedRef.current) {
        reachedRef.current = n
        setReached(n)
      }
    })
    return () => motion.setOnFrame(null)
  }, [motion, g])

  // Step change or replay: move the train where this step needs it.
  useEffect(() => {
    const isReplay = lastReplay.current !== replayToken
    lastReplay.current = replayToken
    const id = ++runId.current
    const target = isPlayground || isChallenge ? 0 : distance(g, at)
    if (isReplay && at >= 0) motion.set(distance(g, at - 1))
    motion.goTo(target).then(async (ok) => {
      if (!ok || id !== runId.current) return
      setArrived(true)
      // The deploy step ends with the commit actually reaching production.
      if (at === LAST && (await motion.wait(900)) && id === runId.current) motion.goTo(dockX(g) - g.x0)
    })
  }, [stepIndex, replayToken, g, motion, at, isPlayground, isChallenge])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  useEffect(() => {
    const el = logBox.current
    if (el) el.scrollTop = el.scrollHeight
  }, [simLog, arrived, stepIndex, stack])

  const run = async () => {
    const id = ++runId.current
    const s = stacks[stack]
    motion.set(0)
    setSim('running')
    setSimLog([])
    for (let i = 0; i < stations.length; i++) {
      const st = stations[i]
      if (!(await motion.goTo(dist(i))) || id !== runId.current) return
      const failing = breakTest && st.key === 'test'
      const r = s.runs[st.key]
      setSimLog((log) => [
        ...log,
        { text: `▶ ${st.name[lang]}`, tone: 'muted' },
        ...r.commands.map((c): LogLine => ({ text: `$ ${c}`, tone: 'cmd' })),
        ...(failing ? s.testFailure : r.output),
      ])
      if (failing) {
        setSim('blocked')
        return
      }
      if (!(await motion.wait(500)) || id !== runId.current) return
    }
    if (!(await motion.goTo(dockX(g) - g.x0)) || id !== runId.current) return
    setSim('passed')
  }

  const answer = (key: StationKey) => {
    const q = questions[challenge.q]
    if (!q || challenge.solved || challenge.picked === q.answer) return
    setChallenge({ ...challenge, picked: key })
    if (key === q.answer) motion.goTo(dist(stations.findIndex((s) => s.key === key)))
  }

  const nextQuestion = () => {
    const next = challenge.q + 1
    motion.goTo(0)
    if (next >= questions.length) {
      setChallenge({ q: challenge.q, picked: challenge.picked, solved: true })
      onComplete()
    } else {
      setChallenge({ q: next, picked: null, solved: false })
    }
  }

  const q = questions[challenge.q]
  const answeredRight = isChallenge && !challenge.solved && challenge.picked === q.answer

  const stateOf = (i: number): StationState => {
    const key = stations[i].key
    if (isChallenge) {
      if (answeredRight && key === q.answer) return q.tone === 'block' ? 'blocked' : 'current'
      if (challenge.picked === key && !answeredRight) return 'blocked'
      return 'idle'
    }
    if (isPlayground && sim === 'blocked' && key === 'test') return 'blocked'
    if (i === at && arrived) return 'current'
    return i <= reached ? 'reached' : 'idle'
  }

  const gateX = (g.xs[2] + g.xs[3]) / 2
  const gateTone: 'idle' | 'pass' | 'block' =
    isPlayground && sim === 'blocked' ? 'block' : !isChallenge && reached >= 3 ? 'pass' : 'idle'
  const showGate = stepIndex >= 3
  const trainTone =
    (isPlayground && sim === 'blocked') || (answeredRight && q.tone === 'block') ? 'block' : 'line'
  const live = !isChallenge && reached > LAST

  const s = stacks[stack]
  const statusChip =
    sim === 'running'
      ? { tone: 'warn', label: text.statusRunning[lang] }
      : sim === 'passed'
        ? { tone: 'pass', label: text.statusPassed[lang] }
        : sim === 'blocked'
          ? { tone: 'block', label: text.statusFailed[lang] }
          : null

  return (
    <div className="pipeline-stage">
      {isPlayground && (
        <div className="stage-actions">
          <button className={`btn primary${sim === 'idle' ? ' is-cta' : ''}`} onClick={run} disabled={sim === 'running'}>
            <Icon name="play" size={16} />
            {text.run[lang]}
          </button>
          <label className="switch">
            <input
              type="checkbox"
              role="switch"
              checked={breakTest}
              disabled={sim === 'running'}
              onChange={(e) => {
                setBreakTest(e.target.checked)
                setSim('idle')
                setSimLog([])
                motion.goTo(0)
              }}
            />
            <span className="switch-track" aria-hidden="true" />
            {sim === 'passed' && !breakTest && <Cue />}
            {text.breakTest[lang]}
          </label>
        </div>
      )}

      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={station ? station.name[lang] : text.depot[lang]}
      >
        <Track
          d={`M ${g.x0} ${g.y} H ${dockX(g)}`}
          color={COLOR}
          bindPath={motion.bindPath}
          bindFill={motion.bindFill}
        />
        {/* Platform stretch under the docked train, filled once the commit is live. */}
        <path
          d={`M ${dockX(g)} ${g.y} H ${g.prod}`}
          stroke={live ? COLOR : 'var(--track)'}
          strokeWidth="10"
          aria-hidden="true"
        />

        <g aria-hidden="true">
          <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" />
          <text className="station-role" x={g.x0} y={g.y + 46} textAnchor="middle" fontSize={g.font - 3}>
            {text.depot[lang]}
          </text>
        </g>

        <g className={`terminus${live ? ' is-live' : ''}`} aria-hidden="true">
          <rect x={g.prod - 6} y={g.y - 20} width="76" height="40" rx="20" className="terminus-pill" />
          <text x={g.prod + 32} y={g.y + 6} textAnchor="middle" className="terminus-label">
            PROD
          </text>
          <text x={g.prod + 32} y={g.y + 46} textAnchor="middle" className="terminus-version" fontSize={g.font - 3}>
            {live ? 'v1.4.2' : 'v1.4.1'}
          </text>
        </g>

        {showGate && <Gate x={gateX} y={g.y} tone={gateTone} half={g.gate} />}

        {stations.map((st, i) => (
          <Station
            key={st.key}
            x={g.xs[i]}
            y={g.y}
            name={st.name[lang]}
            role={g.roles ? st.role[lang] : undefined}
            labelOffset={i % 2 === 1 ? g.stagger : 0}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(i)}
            pressed={!isChallenge && inspected === st.key}
            target={isChallenge && !challenge.solved && !answeredRight}
            onSelect={() => (isChallenge ? answer(st.key) : onInspect(st.key))}
          />
        ))}

        <Train bindRef={motion.bindTrain} label="a1b2c3d" color={COLOR} tone={trainTone} scale={g.scale} />
      </svg>

      {isChallenge ? (
        <div className="console challenge" aria-live="polite">
          {challenge.solved ? (
            <div className="challenge-body">
              <p className="verdict pass">
                <Icon name="check" /> {text.solved[lang]}
              </p>
              <button
                className="btn"
                onClick={() => {
                  setChallenge(freshChallenge)
                  motion.goTo(0)
                }}
              >
                {text.restart[lang]}
              </button>
            </div>
          ) : (
            <div className="challenge-body">
              <div className="console-title">
                {text.question[lang]} {challenge.q + 1} / {questions.length}
              </div>
              <p className="challenge-prompt">{q.prompt[lang]}</p>
              {!answeredRight && <Ask>{text.clickStation[lang]}</Ask>}
              {challenge.picked && (
                <p className={`verdict ${answeredRight ? 'pass' : 'block'}`}>
                  {answeredRight ? `${text.right[lang]} ${q.explain[lang]}` : `${text.wrong[lang]} ${q.hint[lang]}`}
                </p>
              )}
              {answeredRight && (
                <button className="btn primary is-cta" onClick={nextQuestion}>
                  {challenge.q + 1 < questions.length ? text.nextQuestion[lang] : text.finish[lang]}
                  <Icon name="right" size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="console">
          <div className="console-head">
            <Icon name="terminal" size={16} />
            <span>
              runner<span className="console-os"> · ubuntu-latest</span> · {s.runtime}
            </span>
            {statusChip && <span className={`chip chip-${statusChip.tone}`}>{statusChip.label}</span>}
          </div>
          <div className="console-body" ref={logBox} role="log" aria-live="polite">
            {isPlayground ? (
              <pre key="sim">
                {simLog.length === 0 && <span className="log-muted">{text.idle[lang]}</span>}
                {simLog.map((line, i) => (
                  <span key={i} className={`log-line log-${line.tone ?? 'muted'}`}>
                    {line.text}
                    {'\n'}
                  </span>
                ))}
                {sim === 'passed' && <span className="log-line log-ok">{text.passed[lang]}</span>}
                {sim === 'blocked' && <span className="log-line log-fail">{text.blocked[lang]}</span>}
              </pre>
            ) : (
              <pre key={`${stepIndex}-${stack}-${arrived}`}>
                {!station && (
                  <>
                    <span className="log-line log-cmd">$ git log -1 --oneline{'\n'}</span>
                    <span className="log-line log-ok">a1b2c3d {text.commit[lang]}</span>
                  </>
                )}
                {station && !arrived && (
                  <span className="log-line log-muted">
                    … {text.enRoute[lang]} {station.name[lang]}
                  </span>
                )}
                {station &&
                  arrived && [
                    ...s.runs[station.key].commands.map((c) => (
                      <span key={c} className="log-line log-cmd">
                        $ {c}
                        {'\n'}
                      </span>
                    )),
                    ...s.runs[station.key].output.map((line, i) => (
                      <span key={`o${i}`} className={`log-line log-${line.tone ?? 'muted'}`}>
                        {line.text}
                        {'\n'}
                      </span>
                    )),
                    <span key="done" className="log-line log-muted">
                      {station.name[lang]} · {text.doneIn[lang]} {s.runs[station.key].seconds}s
                    </span>,
                  ]}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
