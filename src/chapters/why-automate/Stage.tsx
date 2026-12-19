import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import { Tabs } from '../../components/ui/Tabs'
import type { Lang } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { useTrackMotion, type TrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { deploySteps, STEP, text, tickets, type DeployStepKey } from './content'

const LINE = 'var(--line-1)'
const HUMAN = 'var(--text-muted)'

/** Two parallel tracks: by hand on top, pipeline below, servers at the terminus. */
const WIDE = { w: 890, h: 330, yM: 96, yP: 240, x0: 40, xs: [140, 245, 350, 455, 560, 665], stop: 708, srvX: 822, font: 16, stagger: 0, scale: 1, srvScale: 1 }
const NARROW = { w: 530, h: 320, yM: 92, yP: 232, x0: 20, xs: [74, 140, 206, 272, 338, 404], stop: 424, srvX: 482, font: 15, stagger: 18, scale: 0.6, srvScale: 0.7 }
type Geometry = typeof WIDE

type Srv = 'old' | 'new' | 'broken'
type Speed = 'slow' | 'normal' | 'fast'
const SPEEDS: Record<Speed, { hop: number; dwell: number }> = {
  slow: { hop: 850, dwell: 450 },
  normal: { hop: 520, dwell: 160 },
  fast: { hop: 230, dwell: 30 },
}
const SERVER_COUNTS = ['1', '3', '8'] as const
/** Display order of the commands in the "be the human" game. */
const GAME_ORDER = [2, 0, 5, 3, 1, 4]

interface Game {
  next: number
  errors: number
  start: number | null
  end: number | null
  pipeEnd: number | null
  wrong: number | null
}
const freshGame: Game = { next: 0, errors: 0, start: null, end: null, pipeEnd: null, wrong: null }

interface Challenge {
  t: number
  picked: DeployStepKey | null
  done: boolean
}
const freshChallenge: Challenge = { t: 0, picked: null, done: false }

const errLabel = (lang: Lang, n: number) =>
  `${n} ${lang === 'fr' ? (n > 1 ? text.errors.fr : text.error.fr) : n === 1 ? text.error.en : text.errors.en}`
const fmtSec = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`)
const secs = (ms: number, lang: Lang) => `${(ms / 1000).toFixed(1).replace('.', lang === 'fr' ? ',' : '.')} s`

function Servers({ states, cx, cy, scale }: { states: Srv[]; cx: number; cy: number; scale: number }) {
  const n = states.length
  const d = n === 1 ? { w: 52, h: 40 } : n <= 3 ? { w: 30, h: 30 } : { w: 26, h: 20 }
  const cols = Math.min(n, 4)
  const rows = Math.ceil(n / cols)
  const gap = 5
  const W = cols * d.w + (cols - 1) * gap
  const H = rows * d.h + (rows - 1) * gap
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`} aria-hidden="true">
      {states.map((s, i) => {
        const x = -W / 2 + (i % cols) * (d.w + gap)
        const y = -H / 2 + Math.floor(i / cols) * (d.h + gap)
        return (
          <g key={i} className={`server server-${s}`}>
            <rect x={x} y={y} width={d.w} height={d.h} rx="4" />
            <line x1={x + 5} y1={y + 6} x2={x + d.w - 5} y2={y + 6} />
          </g>
        )
      })}
      <text className="station-role" x="0" y={H / 2 + 20} textAnchor="middle" fontSize="13">
        prod
      </text>
    </g>
  )
}

export function WhyAutomateStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g: Geometry = compact ? NARROW : WIDE
  const manual = useTrackMotion()
  const pipe = useTrackMotion()

  const [count, setCount] = useState<(typeof SERVER_COUNTS)[number]>('3')
  const isChallenge = stepIndex === STEP.challenge
  const [ch, setCh] = useState<Challenge>(freshChallenge)
  const ticket = tickets[ch.t]
  const right = isChallenge && ch.picked === ticket.answer
  const n = stepIndex === STEP.knight ? 8 : stepIndex === STEP.race ? Number(count) : isChallenge ? ticket.servers : 1
  const fresh = (): Srv[] => Array.from({ length: n }, () => 'old')

  const [mSrv, setMSrv] = useState<Srv[]>(fresh)
  const [pSrv, setPSrv] = useState<Srv[]>(fresh)
  const [mMin, setMMin] = useState(0)
  const [pSec, setPSec] = useState(0)
  const [mErr, setMErr] = useState(0)
  const [skipped, setSkipped] = useState<number[]>([])
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [game, setGame] = useState<Game>(freshGame)
  const [mReached, setMReached] = useState(-1)
  const [pReached, setPReached] = useState(-1)

  const runId = useRef(0)

  // Reset the scene when the step, a replay, the geometry or the server count changes.
  const scene = `${stepIndex}/${replayToken}/${compact}/${n}`
  const [prevScene, setPrevScene] = useState(scene)
  const step = `${stepIndex}/${replayToken}`
  const [prevStep, setPrevStep] = useState(step)
  if (prevStep !== step) {
    setPrevStep(step)
    setCh(freshChallenge)
  }
  if (prevScene !== scene) {
    setPrevScene(scene)
    setMSrv(fresh())
    setPSrv(fresh())
    setMMin(0)
    setPSec(0)
    setMErr(0)
    setSkipped([])
    setPhase('idle')
    setGame(freshGame)
  }

  const dist = (i: number) => g.xs[i] - g.x0
  // The train stops just before the servers so it never covers them.
  const endDist = g.stop - g.x0
  const alive = (id: number) => id === runId.current

  // Stations light up as each train reaches them.
  useEffect(() => {
    const watch = (motion: TrackMotion, set: (n: number) => void) => {
      let last = -2
      motion.setOnFrame((d) => {
        const reached = g.xs.filter((x) => x - g.x0 <= d + 1).length - 1
        if (reached !== last) {
          last = reached
          set(reached)
        }
      })
    }
    watch(manual, setMReached)
    watch(pipe, setPReached)
    return () => {
      manual.setOnFrame(null)
      pipe.setOnFrame(null)
    }
  }, [manual, pipe, g])

  async function runManual(
    id: number,
    opts: { n: number; speed: Speed; skipRestart?: number[]; forget?: number[] },
  ): Promise<boolean> {
    const { hop, dwell } = SPEEDS[opts.speed]
    for (let k = 0; k < opts.n; k++) {
      if (!alive(id)) return false
      if (opts.forget?.includes(k)) {
        setMSrv((a) => a.map((s, i) => (i === k ? 'broken' : s)))
        setMErr((e) => e + 1)
        continue
      }
      manual.set(0)
      let slipped = false
      for (let i = 0; i < deploySteps.length; i++) {
        if (!(await manual.goTo(dist(i), { duration: hop })) || !alive(id)) return false
        if (i === deploySteps.length - 1 && opts.skipRestart?.includes(k)) {
          slipped = true
          setSkipped((a) => [...a, i])
          setMErr((e) => e + 1)
          continue
        }
        setMMin((m) => m + deploySteps[i].manualMinutes)
        if (!(await manual.wait(dwell)) || !alive(id)) return false
      }
      if (!(await manual.goTo(endDist, { duration: hop })) || !alive(id)) return false
      setMSrv((a) => a.map((s, i) => (i === k ? (slipped ? 'broken' : 'new') : s)))
    }
    return true
  }

  async function runPipe(id: number, opts: { n: number; hop: number }): Promise<boolean> {
    pipe.set(0)
    for (let i = 0; i < deploySteps.length; i++) {
      if (!(await pipe.goTo(dist(i), { duration: opts.hop })) || !alive(id)) return false
      setPSec((s) => s + deploySteps[i].pipelineSeconds)
      if (!(await pipe.wait(60)) || !alive(id)) return false
    }
    if (!(await pipe.goTo(endDist, { duration: opts.hop })) || !alive(id)) return false
    setPSrv(Array.from({ length: opts.n }, () => 'new'))
    return true
  }

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    manual.set(0)
    pipe.set(0)
    if (stepIndex === STEP.manual) runManual(id, { n: 1, speed: 'slow' })
    else if (stepIndex === STEP.slip) runManual(id, { n: 1, speed: 'slow', skipRestart: [0] })
    else if (stepIndex === STEP.pipeline) runPipe(id, { n: 1, hop: 420 })
    else if (stepIndex === STEP.knight) runManual(id, { n: 8, speed: 'fast', forget: [7] })
    else if (stepIndex === STEP.challenge) manual.set(endDist)
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact, n])

  useEffect(() => {
    for (const motion of [manual, pipe]) {
      if (paused) motion.pause()
      else motion.resume()
    }
  }, [paused, manual, pipe])

  const race = async () => {
    const id = ++runId.current
    setMSrv(fresh())
    setPSrv(fresh())
    setMMin(0)
    setPSec(0)
    setMErr(0)
    setSkipped([])
    setPhase('running')
    const c = Number(count)
    const plan = c === 3 ? { skipRestart: [1] } : c === 8 ? { skipRestart: [4], forget: [7] } : {}
    const [a, b] = await Promise.all([
      runManual(id, { n: c, speed: c === 1 ? 'normal' : 'fast', ...plan }),
      runPipe(id, { n: c, hop: 260 }),
    ])
    if (a && b && alive(id)) setPhase('done')
  }

  const clickCommand = (i: number) => {
    if (game.end !== null) return
    const now = performance.now()
    const start = game.start ?? now
    if (game.start === null) {
      const id = runId.current
      runPipe(id, { n: 1, hop: 220 }).then((ok) => {
        if (ok && alive(id)) setGame((gm) => ({ ...gm, pipeEnd: performance.now() }))
      })
    }
    if (i !== game.next) {
      setMErr((e) => e + 1)
      setGame({ ...game, start, errors: game.errors + 1, wrong: i })
      return
    }
    const next = game.next + 1
    const done = next === deploySteps.length
    manual.goTo(dist(i), { duration: 320 }).then((ok) => {
      if (ok && done) manual.goTo(endDist, { duration: 320 }).then((arrived) => arrived && setMSrv(['new']))
    })
    setGame({ ...game, start, next, end: done ? now : null, wrong: null })
  }

  /** Challenge: the learner names the manual gesture behind the incident; a right pick replays it as a pipeline. */
  const pick = (key: DeployStepKey) => {
    if (right || ch.done) return
    setCh({ ...ch, picked: key })
    if (key !== ticket.answer) return
    const id = ++runId.current
    setPSec(0)
    runPipe(id, { n: ticket.servers, hop: 260 })
  }

  const nextTicket = () => {
    ++runId.current
    pipe.set(0)
    setPSrv(fresh())
    setPSec(0)
    if (ch.t + 1 >= tickets.length) {
      setCh({ ...ch, done: true })
      onComplete()
    } else setCh({ t: ch.t + 1, picked: null, done: false })
  }

  const resetGame = () => {
    ++runId.current
    manual.set(0)
    pipe.set(0)
    setGame(freshGame)
    setMErr(0)
    setMSrv(fresh())
    setPSrv(fresh())
  }

  const isGame = stepIndex === STEP.game
  const manualStat = isGame
    ? `${game.end !== null && game.start !== null ? `${secs(game.end - game.start, lang)} · ` : ''}${errLabel(lang, mErr)}`
    : `${mMin} min · ${errLabel(lang, mErr)}`
  const pipeStat = isGame
    ? `${game.pipeEnd !== null && game.start !== null ? `${secs(game.pipeEnd - game.start, lang)} · ` : ''}${errLabel(lang, 0)}`
    : `${fmtSec(pSec)} · ${errLabel(lang, 0)}`

  const manualState = (i: number): StationState => {
    if (isChallenge) return right && deploySteps[i].key === ticket.answer ? 'blocked' : 'reached'
    return skipped.includes(i) ? 'blocked' : i <= mReached ? 'reached' : 'idle'
  }
  // In the challenge, the manual servers show the incident: stale ones still run the old code.
  const manualServers: Srv[] = isChallenge
    ? Array.from({ length: ticket.servers }, (_, i) => (ticket.stale.includes(i) ? 'broken' : 'new'))
    : mSrv
  const pipeState = (i: number): StationState => (i <= pReached ? 'reached' : 'idle')
  const namesY = (g.yM + g.yP) / 2 + 6
  const soloManual = stepIndex === STEP.knight
  // Without the pipeline track, crop the drawing just below the station names.
  const viewH = soloManual ? namesY + g.stagger + 24 : g.h

  /** The gestures as a list, ticked as the train passes each station. */
  const gestureList = (reached: number, missed: number[]) => (
    <ol className="plain-steps is-two">
      {deploySteps.map((st, i) => {
        const miss = missed.includes(i)
        return (
          <li key={st.key} className={miss ? 'is-missed' : i <= reached ? 'is-done' : undefined}>
            {st.gesture[lang]}
            {miss && ` (${text.forgot[lang]})`}
          </li>
        )
      })}
    </ol>
  )

  /** Where the site stands: nothing yet, every server up to date, or some still on the old version. */
  const siteChip = (srv: Srv[]) =>
    srv.some((s) => s === 'broken') ? (
      <span className="chip chip-block">{text.siteOld[lang]}</span>
    ) : srv.every((s) => s === 'new') ? (
      <span className="chip chip-pass">{text.siteNew[lang]}</span>
    ) : (
      <span className="chip">{text.waiting[lang]}</span>
    )

  const resultCard = (title: string, time: string, errors: number, srv: Srv[]) => (
    <InfoCard title={title} chip={siteChip(srv)}>
      <dl className="fact-list">
        <dt>{text.time[lang]}</dt>
        <dd>{time}</dd>
        <dt>{text.mistakes[lang]}</dt>
        <dd className={errors ? 'is-block' : undefined}>{errors}</dd>
        <dt>{text.serversUpToDate[lang]}</dt>
        <dd>
          {srv.filter((s) => s === 'new').length} / {srv.length}
        </dd>
      </dl>
    </InfoCard>
  )

  let cards: ReactNode = null
  if (stepIndex === STEP.intro) {
    cards = (
      <InfoCard title={text.change[lang]}>
        <dl className="fact-list">
          <dt>{text.what[lang]}</dt>
          <dd>{text.whatText[lang]}</dd>
          <dt>{text.where[lang]}</dt>
          <dd>{text.whereText[lang]}</dd>
          <dt>{text.how[lang]}</dt>
          <dd>{text.howText[lang]}</dd>
        </dl>
        <p className="info-note">{text.twoWays[lang]}</p>
      </InfoCard>
    )
  } else if (stepIndex === STEP.manual || stepIndex === STEP.slip) {
    const slipped = mSrv.some((s) => s === 'broken')
    cards = (
      <InfoCard title={text.checklist[lang]} chip={siteChip(mSrv)}>
        {gestureList(mReached, skipped)}
        {slipped && <p className="info-note is-warn">{text.slipNote[lang]}</p>}
      </InfoCard>
    )
  } else if (stepIndex === STEP.pipeline) {
    cards = (
      <InfoCard title={text.recipe[lang]} chip={siteChip(pSrv)}>
        {gestureList(pReached, [])}
        <p className="info-note">{text.recipeNote[lang]}</p>
      </InfoCard>
    )
  } else if (stepIndex === STEP.race) {
    cards = (
      <>
        {phase === 'idle' && <Ask>{text.raceHint[lang]}</Ask>}
        {resultCard(text.byHand[lang], `${mMin} min`, mErr, mSrv)}
        {resultCard(text.pipeline[lang], fmtSec(pSec), 0, pSrv)}
      </>
    )
  } else if (stepIndex === STEP.knight) {
    const updated = mSrv.filter((s) => s === 'new').length
    const over = mSrv[mSrv.length - 1] === 'broken'
    cards = (
      <>
        <InfoCard title={text.knightTitle[lang]} chip={over ? <span className="chip chip-block">1 / 8</span> : undefined}>
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${(updated / mSrv.length) * 100}%` }} />
          </div>
          <p className="info-note">
            {updated} / {mSrv.length} {text.serversUpToDate[lang].toLowerCase()}
          </p>
          {over && <p className="verdict block">{text.knightForgotten[lang]}</p>}
        </InfoCard>
        {over && (
          <InfoCard title={text.knightCost[lang]}>
            <dl className="fact-list">
              <dt>{text.duration[lang]}</dt>
              <dd>{text.durationText[lang]}</dd>
              <dt>{text.orders[lang]}</dt>
              <dd>{text.ordersText[lang]}</dd>
              <dt>{text.loss[lang]}</dt>
              <dd className="is-block">{text.lossText[lang]}</dd>
            </dl>
          </InfoCard>
        )}
      </>
    )
  }

  return (
    <div className="pipeline-stage is-plain">
      {stepIndex === STEP.race && (
        <div className="stage-actions">
          <span className="toolbar-cue">
            <Cue active={phase === 'idle'} />
            <span className="toolbar-label">{text.servers[lang]}</span>
          </span>
          <Tabs
            label={text.servers[lang]}
            value={count}
            options={SERVER_COUNTS.map((c) => ({ value: c, label: c }))}
            onChange={(c) => {
              ++runId.current
              setCount(c)
            }}
          />
          <button className={`btn primary${phase === 'idle' ? ' is-cta' : ''}`} onClick={race} disabled={phase === 'running'}>
            <Icon name="play" size={16} />
            {text.deploy[lang]}
          </button>
        </div>
      )}

      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${viewH}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={`${text.byHand[lang]} / ${text.pipeline[lang]}`}
      >
        {/* By hand */}
        <g>
          <text className="track-title" x={g.x0 - 9} y="34">
            {text.byHand[lang]}
          </text>
          <text className="track-stat" x={g.w - 16} y="34" textAnchor="end">
            {manualStat}
          </text>
          <Track d={`M ${g.x0} ${g.yM} H ${g.stop}`} color={HUMAN} bindPath={manual.bindPath} bindFill={manual.bindFill} />
          <rect x={g.x0 - 9} y={g.yM - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
          {deploySteps.map((st, i) => (
            <Station
              key={st.key}
              x={g.xs[i]}
              y={g.yM}
              name=""
              ariaLabel={`${st.name[lang]} (${text.byHand[lang]})`}
              color={HUMAN}
              state={manualState(i)}
              pressed={inspected === st.key}
              target={isChallenge && !ch.done && !right}
              onSelect={() => {
                onInspect(st.key)
                if (isChallenge) pick(st.key)
              }}
            />
          ))}
          <Servers states={manualServers} cx={g.srvX} cy={g.yM} scale={g.srvScale} />
          <Train bindRef={manual.bindTrain} label="" color={HUMAN} scale={g.scale} />
        </g>

        {/* Shared station names between the two tracks */}
        <g aria-hidden="true">
          {deploySteps.map((st, i) => (
            <text
              key={st.key}
              className="station-name"
              x={g.xs[i]}
              y={namesY + (i % 2 === 1 ? g.stagger : 0)}
              textAnchor="middle"
              fontSize={g.font}
            >
              {st.name[lang]}
            </text>
          ))}
        </g>

        {/* Pipeline, absent from the Knight Capital step where only the human track matters */}
        {!soloManual && (
          <g>
            <Track d={`M ${g.x0} ${g.yP} H ${g.stop}`} color={LINE} bindPath={pipe.bindPath} bindFill={pipe.bindFill} />
            <rect x={g.x0 - 9} y={g.yP - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
            {deploySteps.map((st, i) => (
              <Station
                key={st.key}
                x={g.xs[i]}
                y={g.yP}
                name=""
                ariaLabel={`${st.name[lang]} (${text.pipeline[lang]})`}
                color={LINE}
                state={pipeState(i)}
                pressed={inspected === st.key}
                onSelect={() => onInspect(st.key)}
              />
            ))}
            <Servers states={pSrv} cx={g.srvX} cy={g.yP} scale={g.srvScale} />
            <Train bindRef={pipe.bindTrain} label="" color={LINE} scale={g.scale} />
            <text className="track-title" x={g.x0 - 9} y={g.yP + 66}>
              {text.pipeline[lang]}
            </text>
            <text className="track-stat" x={g.w - 16} y={g.yP + 66} textAnchor="end">
              {pipeStat}
            </text>
          </g>
        )}
      </svg>

      {isChallenge ? (
        <div className="console challenge">
          {ch.done ? (
            <div className="challenge-body">
              <p className="verdict pass">
                <Icon name="check" /> {text.solved[lang]}
              </p>
            </div>
          ) : (
            <div className="challenge-body">
              <span className="console-title">
                {text.ticket[lang]} {ch.t + 1} / {tickets.length}
              </span>
              <p className="challenge-prompt">{ticket.symptom[lang]}</p>
              {!right && <Ask>{text.pickHint[lang]}</Ask>}
              {ch.picked && (
                <p className={`verdict ${right ? 'pass' : 'block'}`} aria-live="polite">
                  {right ? ticket.explain[lang] : text.wrongPick[lang]}
                </p>
              )}
              {right && (
                <button className="btn primary is-cta" onClick={nextTicket}>
                  {ch.t + 1 < tickets.length ? text.nextTicket[lang] : text.finish[lang]}
                  <Icon name="right" size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      ) : isGame ? (
        <div className="console challenge">
          <div className="challenge-body">
            {game.end === null ? (
              <Ask>{text.gameStart[lang]}</Ask>
            ) : (
              <p className="verdict pass">
                {text.you[lang]} : {secs(game.end - (game.start ?? game.end), lang)}, {errLabel(lang, game.errors)} ·{' '}
                {text.pipeline[lang]} :{' '}
                {game.pipeEnd !== null && game.start !== null ? secs(game.pipeEnd - game.start, lang) : '...'},{' '}
                {errLabel(lang, 0)}
              </p>
            )}
            <div className="command-grid">
              {GAME_ORDER.map((i) => {
                const st = deploySteps[i]
                const done = i < game.next
                return (
                  <button
                    key={st.key}
                    className={`command-chip${done ? ' is-done' : ''}${game.wrong === i ? ' is-wrong' : ''}`}
                    onClick={() => clickCommand(i)}
                    disabled={done || game.end !== null}
                  >
                    <span className="command-name">{st.name[lang]}</span>
                    <span className="command-desc">{st.gesture[lang]}</span>
                  </button>
                )
              })}
            </div>
            {game.end !== null && (
              <button className="btn" onClick={resetGame}>
                <Icon name="replay" size={16} />
                {text.retry[lang]}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="card-panes">{cards}</div>
      )}
    </div>
  )
}
