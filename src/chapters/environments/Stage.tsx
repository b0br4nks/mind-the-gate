import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import type { Lang } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { cases, checksum, dbName, envs, logsName, STEP, text, type Case, type EnvDef, type EnvKey } from './content'

const COLOR = 'var(--line-1)'
const PROD = 3
const BASE_ERR = 0.2

/** Build, then the three environments, each with a card under its station. */
const WIDE = { w: 820, h: 262, y: 66, x0: 26, xs: [100, 300, 500, 700], cardW: 176, cardY: 128, cardH: 124, font: 18, scale: 0.9, small: 15, big: 22, shortSum: false }
const NARROW = { w: 540, h: 262, y: 62, x0: 14, xs: [68, 200, 332, 464], cardW: 124, cardY: 124, cardH: 128, font: 17, scale: 0.62, small: 14, big: 19, shortSum: true }
type Geometry = typeof WIDE

type Phase = 'idle' | 'moving' | 'incident' | 'recovering'

interface Scene {
  versions: string[]
  at: number
}

function sceneFor(stepIndex: number): Scene {
  if (stepIndex === STEP.challenge) return { versions: cases[0].versions, at: PROD }
  if (stepIndex === STEP.config) return { versions: ['v1.4.3', 'v1.4.3', 'v1.4.3', 'v1.4.3'], at: PROD }
  if (stepIndex === STEP.incident || stepIndex === STEP.rollback)
    return { versions: ['v1.4.4', 'v1.4.3', 'v1.4.3', 'v1.4.3'], at: 0 }
  return { versions: ['v1.4.3', 'v1.4.2', 'v1.4.2', 'v1.4.2'], at: 0 }
}

const pct = (n: number, lang: Lang) => `${n.toFixed(1).replace('.', lang === 'fr' ? ',' : '.')} %`
const errTone = (n: number) => (n < 1 ? 'pass' : n < 5 ? 'warn' : 'block')

interface Challenge {
  s: number
  picked: string | null
  done: boolean
}
const freshChallenge: Challenge = { s: 0, picked: null, done: false }

/** Did the learner solve this case: the right environment clicked, or the right reaction picked? */
const isRight = (c: Case, picked: string | null) =>
  picked !== null && (c.answer ? picked === c.answer : !!c.options?.find((o) => o.id === picked)?.correct)

export function EnvironmentsStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g: Geometry = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const dists = g.xs.map((x) => x - g.x0)
  const reached = useReached(motion, dists)

  const initial = sceneFor(stepIndex)
  const [versions, setVersions] = useState<string[]>(initial.versions)
  const [trainLabel, setTrainLabel] = useState(initial.versions[0])
  const [prodErr, setProdErr] = useState(BASE_ERR)
  const [failed, setFailed] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [rollbackMs, setRollbackMs] = useState<number | null>(null)
  const isChallenge = stepIndex === STEP.challenge
  const [ch, setCh] = useState<Challenge>(freshChallenge)
  const cs = cases[ch.s]
  const solved = isChallenge && isRight(cs, ch.picked)

  const runId = useRef(0)
  const incidentAt = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setVersions(initial.versions)
    setTrainLabel(initial.versions[0])
    setProdErr(BASE_ERR)
    setFailed(0)
    setPhase('idle')
    setRollbackMs(null)
    setCh(freshChallenge)
  }

  const alive = (id: number) => id === runId.current
  const build = versions[0]
  const next = versions.findIndex((v, i) => i > 0 && v !== build)

  /** Moves the build's artifact to environment i. */
  async function promote(id: number, i: number, version: string): Promise<boolean> {
    setPhase('moving')
    if (!(await motion.goTo(dists[i])) || !alive(id)) return false
    setVersions((v) => v.map((x, k) => (k === i ? version : x)))
    if (i === PROD && version === 'v1.4.4') {
      incidentAt.current = performance.now()
      setPhase('incident')
    } else setPhase('idle')
    return true
  }

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    const s = sceneFor(stepIndex)
    motion.set(dists[s.at])
    if (stepIndex === STEP.promote || stepIndex === STEP.incident) {
      const version = s.versions[0]
      ;(async () => {
        if (!(await motion.wait(500)) || !alive(id)) return
        for (let i = 1; i <= PROD; i++) {
          if (!(await promote(id, i, version))) return
          if (i < PROD && (!(await motion.wait(650)) || !alive(id))) return
        }
      })()
    }
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  // While prod burns, errors climb and failed requests pile up. After a rollback, they settle.
  const settled = phase === 'recovering' && prodErr <= BASE_ERR
  useEffect(() => {
    if (paused || settled || (phase !== 'incident' && phase !== 'recovering')) return
    const timer = window.setInterval(() => {
      if (phase === 'incident') {
        setProdErr((e) => Math.min(12, e + 0.9))
        setFailed((f) => f + 37)
      } else setProdErr((e) => Math.max(BASE_ERR, e - 2.4))
    }, 160)
    return () => window.clearInterval(timer)
  }, [phase, paused, settled])

  const promoteNext = () => {
    if (next < 1) return
    promote(runId.current, next, build)
  }

  const rollback = async (version = 'v1.4.3') => {
    const id = runId.current
    const ms = performance.now() - incidentAt.current
    setPhase('moving')
    setTrainLabel(version)
    motion.set(dists[PROD - 1])
    if (!(await motion.goTo(dists[PROD], { duration: 600 })) || !alive(id)) return
    setVersions((v) => v.map((x, k) => (k === PROD ? version : x)))
    setRollbackMs(ms)
    setPhase('recovering')
  }

  /** Challenge: lays out case s on the cards, with production failing when the case says so. */
  const openCase = (s: number) => {
    ++runId.current
    const c = cases[s]
    setVersions(c.versions)
    setTrainLabel(c.versions[0])
    setProdErr(c.burning ? 3 : BASE_ERR)
    setFailed(0)
    setRollbackMs(null)
    setPhase(c.burning ? 'incident' : 'idle')
    incidentAt.current = performance.now()
    motion.set(dists[PROD])
    setCh({ s, picked: null, done: false })
  }

  const pickEnv = (key: EnvKey) => {
    if (!isChallenge || !cs.answer || solved) return
    setCh({ ...ch, picked: key })
  }

  const pickOption = (o: NonNullable<Case['options']>[number]) => {
    if (solved || phase === 'moving') return
    setCh({ ...ch, picked: o.id })
    if (o.correct && o.rollbackTo) rollback(o.rollbackTo)
  }

  const nextCase = () => {
    if (ch.s + 1 >= cases.length) {
      setCh({ ...ch, done: true })
      onComplete()
    } else openCase(ch.s + 1)
  }

  const restart = () => {
    ++runId.current
    const s = sceneFor(stepIndex)
    setVersions(s.versions)
    setTrainLabel(s.versions[0])
    setProdErr(BASE_ERR)
    setFailed(0)
    setPhase('idle')
    setRollbackMs(null)
    motion.set(dists[0])
  }

  const burning = phase === 'incident'
  const showConfig = stepIndex === STEP.config || (isChallenge && !!cs.config)
  const sumOf = (i: number) => (isChallenge ? cs.sums?.[i] : null) ?? checksum[versions[i]]
  const configOf = (env: EnvDef) => (isChallenge ? { ...env.config, ...cs.config?.[env.key] } : env.config)
  // The environment the learner found at fault turns red.
  const faulty = (i: number) => solved && !!cs.answer && i > 0 && envs[i - 1].key === cs.answer
  const isPractice = stepIndex === STEP.rollback
  const errOf = (i: number) => (i === PROD ? prodErr : BASE_ERR)

  const stateOf = (i: number): StationState => {
    if ((i === PROD && burning) || faulty(i)) return 'blocked'
    if (i === reached && phase !== 'moving') return 'current'
    return i <= reached || versions[i] === build ? 'reached' : 'idle'
  }

  const secs = (ms: number) => `${(ms / 1000).toFixed(1).replace('.', lang === 'fr' ? ',' : '.')} s`

  const failedChip =
    burning || failed > 0 ? (
      <span className={`chip chip-${burning ? 'block' : 'warn'}`}>
        {failed.toLocaleString(lang)} {text.failedReq[lang]}
      </span>
    ) : undefined

  let cards: ReactNode = null
  if (stepIndex === STEP.envs) {
    cards = (
      <InfoCard title={text.whoUses[lang]}>
        <dl className="fact-list">
          {envs.map((e) => [<dt key={`t-${e.key}`}>{e.name[lang]}</dt>, <dd key={`d-${e.key}`}>{e.role[lang]}</dd>])}
        </dl>
      </InfoCard>
    )
  } else if (stepIndex === STEP.promote) {
    cards = (
      <>
        <InfoCard title={text.thePackage[lang]}>
          <dl className="fact-list">
            <dt>{text.version[lang]}</dt>
            <dd>{build}</dd>
            <dt>{text.fingerprintCap[lang]}</dt>
            <dd>{checksum[build]}</dd>
          </dl>
          <p className="info-note">{text.fingerprintNote[lang]}</p>
        </InfoCard>
        <InfoCard title={text.promoteTo[lang]}>
          <ol className="plain-steps">
            {envs.map((e, k) => (
              <li key={e.key} className={versions[k + 1] === build ? 'is-done' : undefined}>
                {e.name[lang]} {text.receives[lang]} {build} · {text.sameSum[lang]}
              </li>
            ))}
          </ol>
        </InfoCard>
      </>
    )
  } else if (stepIndex === STEP.config) {
    cards = (
      <InfoCard title={text.settings[lang]}>
        <dl className="fact-list">
          <dt>{text.database[lang]}</dt>
          <dd>{text.databaseWhat[lang]}</dd>
          <dt>{text.logs[lang]}</dt>
          <dd>{text.logsWhat[lang]}</dd>
          <dt>{text.machines[lang]}</dt>
          <dd>{text.machinesWhat[lang]}</dd>
        </dl>
        <p className="info-note">{text.settingsNote[lang]}</p>
      </InfoCard>
    )
  } else if (stepIndex === STEP.incident || isPractice) {
    cards = (
      <InfoCard title={text.production[lang]} chip={failedChip}>
        {isPractice && phase === 'idle' && next >= 1 && <Ask>{text.practiceHint[lang]}</Ask>}
        <dl className="fact-list">
          <dt>{text.version[lang]}</dt>
          <dd>{versions[PROD]}</dd>
          <dt>{text.errorRate[lang]}</dt>
          <dd className={burning ? 'is-block' : undefined}>{pct(prodErr, lang)}</dd>
        </dl>
        {burning && <p className="verdict block">{text.incidentLog[lang]}</p>}
        {burning && isPractice && <Ask>{text.rollbackNow[lang]}</Ask>}
        {rollbackMs !== null && (
          <>
            <p className="verdict pass">
              {text.rolledBackIn[lang]} {secs(rollbackMs)} · {failed.toLocaleString(lang)} {text.failedReq[lang]}.
            </p>
            <p className="info-note">{text.rebuildWould[lang]}</p>
          </>
        )}
      </InfoCard>
    )
  }

  return (
    <div className="pipeline-stage is-plain">
      {isPractice && (
        <div className="stage-actions">
          <button className={`btn primary${phase === 'idle' ? ' is-cta' : ''}`} onClick={promoteNext} disabled={next < 1 || phase === 'moving'}>
            <Icon name="right" size={16} />
            {text.promoteTo[lang]} {next >= 1 ? envs[next - 1].name[lang] : envs[2].name[lang]}
          </button>
          {burning && <Cue />}
          <button className={`btn${burning ? ' btn-danger' : ''}`} onClick={() => rollback()} disabled={!burning}>
            <Icon name="replay" size={16} />
            {text.rollback[lang]}
          </button>
          {settled && (
            <button className="btn" onClick={restart}>
              {text.restart[lang]}
            </button>
          )}
        </div>
      )}

      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={envs.map((e) => e.name[lang]).join(', ')}
      >
        <Track d={`M ${g.x0} ${g.y} H ${g.xs[PROD]}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />

        {g.xs.map((x, i) => {
          const env = i > 0 ? envs[i - 1] : null
          const key = env?.key ?? 'build'
          const v = versions[i]
          const same = i > 0 && sumOf(i) === sumOf(0)
          const cfg = env ? configOf(env) : null
          const err = errOf(i)
          const left = x - g.cardW / 2
          const top = g.cardY
          const pad = 12
          return (
            <g key={key}>
              <Station
                x={x}
                y={g.y}
                name={env ? env.name[lang] : text.build[lang]}
                fontSize={g.font}
                color={COLOR}
                state={i === 0 ? 'reached' : stateOf(i)}
                pressed={inspected === key}
                target={isChallenge && !ch.done && !!cs.answer && !solved && i > 0}
                onSelect={() => {
                  onInspect(key)
                  if (env) pickEnv(env.key)
                }}
              />
              <g
                className={`env-card${(i === PROD && burning) || faulty(i) ? ' is-burning' : ''}${i === 0 ? ' is-build' : ''}`}
                aria-hidden="true"
              >
                <rect x={left} y={top} width={g.cardW} height={g.cardH} rx="10" className="env-card-bg" />
                <text x={left + pad} y={top + 30} className="env-version" fontSize={g.big} key={`${key}-${v}`}>
                  {v}
                </text>
                {showConfig && cfg ? (
                  <>
                    <text
                      x={left + pad}
                      y={top + 60}
                      className="env-config"
                      fontSize={g.small}
                    >
                      {dbName[cfg.db][lang]}
                    </text>
                    <text x={left + pad} y={top + 84} className="env-config" fontSize={g.small}>
                      {logsName[cfg.logs][lang]}
                    </text>
                    <text x={left + pad} y={top + 108} className="env-config" fontSize={g.small}>
                      {cfg.machines} {g.shortSum ? 'x' : cfg.machines > 1 ? text.machinesN[lang] : text.machine1[lang]}
                    </text>
                  </>
                ) : (
                  <>
                    <text
                      x={left + pad}
                      y={top + 56}
                      className={`env-sum${same ? ' is-same' : ''}`}
                      fontSize={g.small - 1}
                    >
                      {!g.shortSum && <tspan className="env-sum-label">{text.fingerprint[lang]} </tspan>}
                      {sumOf(i)}
                    </text>
                    {i === 0 ? (
                      <text x={left + pad} y={top + 104} className="env-note" fontSize={g.small}>
                        {text.package[lang]}
                      </text>
                    ) : (
                      <>
                        <rect x={left + pad} y={top + 74} width={g.cardW - pad * 2} height="7" rx="3.5" className="env-meter" />
                        <rect
                          x={left + pad}
                          y={top + 74}
                          width={g.cardW - pad * 2}
                          height="7"
                          rx="3.5"
                          className={`env-meter-fill tone-${errTone(err)}`}
                          style={{ transform: `scaleX(${Math.max(0.04, Math.min(1, err / 12))})` }}
                        />
                        <text x={left + pad} y={top + 106} className={`env-err tone-${errTone(err)}`} fontSize={g.small}>
                          {pct(err, lang)} {text.errors[lang]}
                        </text>
                      </>
                    )}
                  </>
                )}
              </g>
            </g>
          )
        })}

        <Train bindRef={motion.bindTrain} label={trainLabel} color={COLOR} tone={burning ? 'block' : 'line'} scale={g.scale} />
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
              <div className="place-row">
                <span className="console-title">
                  {text.situation[lang]} {ch.s + 1} / {cases.length}
                </span>
                {failed > 0 && (
                  <span className={`chip chip-${burning ? 'block' : 'warn'}`}>
                    {failed.toLocaleString(lang)} {text.failedReq[lang]}
                  </span>
                )}
              </div>
              <p className="challenge-prompt">{cs.prompt[lang]}</p>
              {cs.answer && !solved && <Ask>{text.clickEnv[lang]}</Ask>}
              {cs.options && (
                <div className="choice-row">
                  {cs.options.map((o) => (
                    <button
                      key={o.id}
                      className={`btn${ch.picked === o.id ? (o.correct ? ' is-right' : ' is-wrong') : ''}`}
                      onClick={() => pickOption(o)}
                      disabled={solved || phase === 'moving'}
                    >
                      {o.label[lang]}
                    </button>
                  ))}
                </div>
              )}
              {ch.picked && (
                <p className={`verdict ${solved ? 'pass' : 'block'}`} aria-live="polite">
                  {cs.options
                    ? cs.options.find((o) => o.id === ch.picked)?.feedback[lang]
                    : (solved ? cs.right : cs.wrong)?.[lang]}
                </p>
              )}
              {solved && (cs.answer || phase === 'recovering') && (
                <button className="btn primary is-cta" onClick={nextCase}>
                  {ch.s + 1 < cases.length ? text.nextCase[lang] : text.finish[lang]}
                  <Icon name="right" size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="card-panes">{cards}</div>
      )}
    </div>
  )
}
