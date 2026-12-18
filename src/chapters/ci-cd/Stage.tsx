import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { stacks, type LogLine, type StationRun } from '../../data/stacks'
import type { Lang } from '../../i18n/strings'
import { useCompact } from '../../lib/media'
import { useStack } from '../../lib/prefs'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  autoUntil,
  leadTime,
  modeOfStep,
  modeShort,
  placement,
  slotLabel,
  stations,
  STEP,
  teams,
  text,
  type Mode,
} from './content'

const COLOR = 'var(--line-1)'
const LAST = stations.length - 1

/** One line, six stations, an approval gate that slides along it. */
const WIDE = { w: 800, h: 252, y: 168, x0: 40, xs: [110, 230, 350, 470, 590, 710], end: 750, font: 18, roles: true, stagger: 0, scale: 1, gate: 22, bandY: 52 }
const NARROW = { w: 540, h: 240, y: 150, x0: 24, xs: [70, 150, 230, 310, 390, 470], end: 500, font: 15, roles: false, stagger: 20, scale: 0.7, gate: 12, bandY: 38 }
type Geometry = typeof WIDE

type Run = 'idle' | 'running' | 'waiting' | 'live'

interface Challenge {
  q: number
  picked: Mode | null
  solved: boolean
}

const freshChallenge: Challenge = { q: 0, picked: null, solved: false }
const SLOTS = ['ci', 'delivery'] as const

/** Where the human gate stands for a mode. Continuous deployment parks it past the end, hidden. */
const gateX = (g: Geometry, mode: Mode) => {
  const i = autoUntil[mode]
  return i >= LAST ? g.end + 40 : (g.xs[i] + g.xs[i + 1]) / 2
}

const fmtSec = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`)
const secs = (ms: number, lang: Lang) => `${(ms / 1000).toFixed(1).replace('.', lang === 'fr' ? ',' : '.')} s`

export function CiCdStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g: Geometry = compact ? NARROW : WIDE
  const stack = useStack()
  const s = stacks[stack]
  const motion = useTrackMotion()
  const dists = g.xs.map((x) => x - g.x0)
  const reached = useReached(motion, dists)

  const isChallenge = stepIndex === STEP.challenge
  const [ch, setCh] = useState<Challenge>(freshChallenge)
  const team = teams[ch.q]
  const right = isChallenge && !ch.solved && ch.picked === team.mode
  // In the challenge, the gate only appears once the learner has placed it right.
  const mode: Mode | null = modeOfStep(stepIndex) ?? (right ? team.mode : null)

  const [run, setRun] = useState<Run>('idle')
  const [log, setLog] = useState<LogLine[]>([])
  const [pipeSec, setPipeSec] = useState(0)
  const [waited, setWaited] = useState<number | null>(null)

  const runId = useRef(0)
  const waitStart = useRef(0)
  const logBox = useRef<HTMLDivElement>(null)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setRun('idle')
    setLog([])
    setPipeSec(0)
    setWaited(null)
    setCh(freshChallenge)
  }

  const alive = (id: number) => id === runId.current
  const push = (...lines: LogLine[]) => setLog((l) => [...l, ...lines])

  const runOf = (i: number): StationRun => {
    const key = stations[i].key
    if (key === 'commit') return s.runs.trigger
    if (key === 'staging')
      return {
        commands: [`./deploy.sh ${s.artifact} --env staging`],
        output: [{ text: '✓ staging now serves v1.4.2', tone: 'ok' }],
        seconds: 20,
      }
    if (key === 'prod') return s.runs.deploy
    return s.runs[key]
  }

  async function ride(id: number, from: number, to: number, m: Mode): Promise<boolean> {
    for (let i = from; i <= to; i++) {
      if (i === from) setRun('running')
      if (!(await motion.goTo(dists[i])) || !alive(id)) return false
      const r = runOf(i)
      const who = m === 'ci' && i > autoUntil.ci ? `${text.byHand[lang]} ` : ''
      push(
        { text: `▶ ${stations[i].name[lang]}`, tone: 'muted' },
        ...r.commands.map((c): LogLine => ({ text: `${who}$ ${c}`, tone: 'cmd' })),
        ...r.output,
      )
      setPipeSec((t) => t + r.seconds)
      if (i < to && (!(await motion.wait(280)) || !alive(id))) return false
    }
    return true
  }

  /** Rides from the depot to the last automatic station, then waits for a human or goes live. */
  async function launch(id: number, m: Mode) {
    if (!(await ride(id, 0, autoUntil[m], m))) return
    if (autoUntil[m] < LAST) {
      waitStart.current = performance.now()
      push({ text: m === 'ci' ? text.ciWait[lang] : text.deliveryWait[lang], tone: 'warn' })
      setRun('waiting')
    } else {
      push({ text: text.noHuman[lang], tone: 'ok' })
      setRun('live')
    }
  }

  async function approve() {
    if (run !== 'waiting' || !mode) return
    const id = runId.current
    setWaited(performance.now() - waitStart.current)
    if (mode === 'delivery') push({ text: text.approved[lang], tone: 'ok' })
    setRun('running')
    if (await ride(id, autoUntil[mode] + 1, LAST, mode)) setRun('live')
  }

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    const m = modeOfStep(stepIndex)
    if (m) {
      motion.set(0)
      launch(id, m)
    } else motion.goTo(0)
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  /** Challenge: place the human for the current team. A right pick sends the train as far as it goes alone. */
  const pick = (m: Mode) => {
    if (right || ch.solved) return
    setCh({ ...ch, picked: m })
    if (m !== team.mode) return
    const id = ++runId.current
    motion.set(0)
    setLog([])
    launch(id, m)
  }

  const nextTeam = () => {
    ++runId.current
    motion.goTo(0)
    setRun('idle')
    setLog([])
    if (ch.q + 1 >= teams.length) {
      setCh({ ...ch, solved: true })
      onComplete()
    } else setCh({ q: ch.q + 1, picked: null, solved: false })
  }

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  useEffect(() => {
    const el = logBox.current
    if (el) el.scrollTop = el.scrollHeight
  }, [log, run])

  const live = run === 'live' && reached >= LAST
  const stateOf = (i: number): StationState => {
    if (i > reached) return 'idle'
    if (i === reached && (run === 'waiting' || run === 'live')) return 'current'
    return 'reached'
  }

  const gx = mode ? gateX(g, mode) : g.end + 40
  const showGate = mode !== null && mode !== 'deployment'
  const gateTone: GateTone =
    run === 'waiting' ? 'warn' : mode && reached > autoUntil[mode] ? 'pass' : 'idle'
  const autoFrac = mode ? (mode === 'deployment' ? 1 : (gx - g.x0) / (g.end - g.x0)) : 0
  const showActions = stepIndex === STEP.ci || stepIndex === STEP.delivery
  const sep = lang === 'fr' ? ' : ' : ': '
  const approveLabel = mode === 'ci' ? text.release[lang] : text.approve[lang]

  const status =
    run === 'running'
      ? { tone: 'warn', label: text.statusRunning[lang] }
      : run === 'waiting'
        ? { tone: 'warn', label: text.statusWaiting[lang] }
        : run === 'live'
          ? { tone: 'pass', label: text.statusLive[lang] }
          : null

  return (
    <div className="pipeline-stage">
      {showActions && (
        <div className="stage-actions">
          {mode !== 'deployment' && run === 'waiting' && (
            <span className="toolbar-cue ask">
              <Cue />
              {text.approveNow[lang]}
            </span>
          )}
          {mode !== 'deployment' && (
            <button className={`btn primary${run === 'waiting' ? ' is-cta' : ''}`} onClick={approve} disabled={run !== 'waiting'}>
              <Icon name="check" size={16} />
              {approveLabel}
            </button>
          )}
        </div>
      )}

      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={mode ? modeShort[mode][lang] : text.question[lang]}
      >
        {mode && (
          <g className="cd-band" aria-hidden="true">
            <line className="cd-band-human" x1={g.x0 + 4} y1={g.bandY + 4} x2={g.end - 4} y2={g.bandY + 4} />
            <rect
              className="cd-band-auto"
              x={g.x0}
              y={g.bandY}
              width={g.end - g.x0}
              height="8"
              rx="4"
              style={{ transform: `scaleX(${autoFrac})` }}
            />
            <text className="cd-band-label is-auto" x={g.x0} y={g.bandY - 10}>
              {text.automatic[lang]}
            </text>
            <text
              className={`cd-band-label is-human${showGate ? '' : ' is-hidden'}`}
              x={g.end}
              y={g.bandY - 10}
              textAnchor="end"
            >
              {text.human[lang]}
            </text>
          </g>
        )}

        <Track d={`M ${g.x0} ${g.y} H ${g.xs[LAST]}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />

        <g
          className={`approval${showGate ? '' : ' is-hidden'}`}
          style={{ transform: `translateX(${gx}px)` }}
          aria-hidden="true"
        >
          <Gate x={0} y={g.y} tone={gateTone} half={g.gate} />
          <g className={`approval-person tone-${gateTone}`}>
            <circle cx="0" cy={g.y - 88} r="6" />
            <path d={`M -10 ${g.y - 72} q 10 -14 20 0 z`} />
          </g>
        </g>

        {stations.map((st, i) => (
          <Station
            key={st.key}
            x={g.xs[i]}
            y={g.y}
            name={st.name[lang]}
            role={g.roles ? (st.key === 'prod' ? (live ? `v1.4.2 ${text.live[lang]}` : 'v1.4.1') : st.role[lang]) : undefined}
            labelOffset={i % 2 === 1 ? g.stagger : 0}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(i)}
            pressed={inspected === st.key}
            onSelect={() => onInspect(st.key)}
          />
        ))}

        {isChallenge &&
          !right &&
          !ch.solved &&
          SLOTS.map((m) => {
            const x = gateX(g, m)
            const h = g.gate
            return (
              <g
                key={m}
                className={`gate-slot${ch.picked === m ? ' is-wrong' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={slotLabel[m][lang]}
                onClick={() => pick(m)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    pick(m)
                  }
                }}
              >
                <rect className="gate-slot-hit" x={x - h - 14} y={g.y - 92} width={h * 2 + 28} height="104" rx="8" />
                <path className="gate-slot-outline" d={`M ${x - h} ${g.y + 8} V ${g.y - 62} H ${x + h} V ${g.y + 8}`} />
                <text className="gate-slot-mark" x={x} y={g.y - 74} textAnchor="middle">
                  ?
                </text>
              </g>
            )
          })}

        <Train bindRef={motion.bindTrain} label="a1b2c3d" color={COLOR} tone={live ? 'pass' : 'line'} scale={g.scale} />
      </svg>

      {isChallenge ? (
        <div className="console challenge">
          {ch.solved ? (
            <div className="challenge-body">
              <p className="verdict pass">
                <Icon name="check" /> {text.solved[lang]}
              </p>
              <button className="btn" onClick={() => setCh(freshChallenge)}>
                {text.restart[lang]}
              </button>
            </div>
          ) : (
            <div className="challenge-body">
              <span className="console-title">
                {text.team[lang]} {ch.q + 1} / {teams.length}
              </span>
              <p className="challenge-prompt">{team.who[lang]}</p>
              {!right && (
                <>
                  <Ask>{text.pickSlot[lang]}</Ask>
                  <div className="choice-row or-row">
                    <span className="muted">{text.orNobody[lang]}</span>
                    <button
                      className={`btn${ch.picked === 'deployment' ? ' is-wrong' : ''}`}
                      onClick={() => pick('deployment')}
                    >
                      {text.nobody[lang]}
                    </button>
                  </div>
                </>
              )}
              {ch.picked && (
                <p className={`verdict ${right ? 'pass' : 'block'}`} aria-live="polite">
                  {right
                    ? `${text.right[lang]} ${placement[ch.picked][lang]}`
                    : `${placement[ch.picked][lang]} ${text.wrong[lang]}`}
                </p>
              )}
              {right && (
                <button className="btn primary is-cta" onClick={nextTeam}>
                  {ch.q + 1 < teams.length ? text.nextTeam[lang] : text.finish[lang]}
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
            {status && <span className={`chip chip-${status.tone}`}>{status.label}</span>}
          </div>
          <div className="console-body" ref={logBox} role="log" aria-live="polite">
            <pre key={scene}>
              {stepIndex === STEP.intro && (
                <>
                  <span className="log-line log-cmd">$ git log -1 --oneline</span>
                  <span className="log-line log-ok">a1b2c3d Add a 10% cart discount</span>
                  <span className="log-line log-warn">{text.question[lang]}</span>
                </>
              )}
              {log.map((line, i) => (
                <span key={i} className={`log-line log-${line.tone ?? 'muted'}`}>
                  {line.text}
                </span>
              ))}
              {live && mode && (
                <span className="log-line log-ok">
                  {text.pipelineTime[lang]}
                  {sep}
                  {fmtSec(pipeSec)}
                  {waited !== null && ` · ${text.waited[lang]}${sep}${secs(waited, lang)}`} · {text.realLife[lang]}
                  {sep}
                  {leadTime[mode][lang]}
                </span>
              )}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
