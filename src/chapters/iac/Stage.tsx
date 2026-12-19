import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import type { Lang, Localized } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  attackerView,
  findings,
  openKnobs,
  resourceOf,
  resourceOfKnob,
  resources,
  RISKY,
  safeKnobs,
  STEP,
  text,
  type Knob,
  type Knobs,
  type ResKey,
  type Resource,
  type Risky,
} from './content'

const COLOR = 'var(--line-2)'
const WIDE = {
  w: 880,
  h: 252,
  x: { assets: 110, lb: 270, app: 450, db: 630, invoices: 790 } as Record<ResKey, number>,
  font: 14,
  scale: 0.62,
  cloudLabel: 360,
}
const NARROW = {
  w: 560,
  h: 252,
  x: { assets: 60, lb: 150, app: 290, db: 430, invoices: 500 } as Record<ResKey, number>,
  font: 13,
  scale: 0.5,
  cloudLabel: 220,
}
/** The request line (load balancer, app, database) and the row of storage below it. */
const ROW = 126
const LOW = 192
const BAND_BOTTOM = 42
const CLOUD_TOP = 64
const MAIN: ResKey[] = ['lb', 'app', 'db']
/** Order of the plan's lines. */
const PLAN_ORDER: ResKey[] = ['lb', 'app', 'db', 'invoices', 'assets']

type Verdict = { tone: 'pass' | 'warn' | 'block'; text: Localized }

const isRisky = (k: Knob): k is Risky => (RISKY as Knob[]).includes(k)
const yOf = (key: ResKey) => (key === 'assets' || key === 'invoices' ? LOW : ROW)
/** The app's label is kept short so the branches to the storage clear it. */
const mapName = (r: Resource, lang: Lang) => (r.key === 'app' ? 'App' : r.name[lang])

function initialKnobs(stepIndex: number): Knobs {
  return stepIndex === STEP.scan || stepIndex === STEP.challenge ? openKnobs : safeKnobs
}

export function IacStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()

  const isInfra = stepIndex === STEP.infra
  const isDoors = stepIndex === STEP.doors
  const isScan = stepIndex === STEP.scan
  const isDrift = stepIndex === STEP.drift
  const isChallenge = stepIndex === STEP.challenge

  const [knobs, setKnobs] = useState<Knobs>(() => initialKnobs(stepIndex))
  const [clicked, setClicked] = useState(false)
  const [touched, setTouched] = useState(false)
  const [compared, setCompared] = useState(false)
  const [restored, setRestored] = useState(false)
  const [last, setLast] = useState<Verdict | null>(null)
  const [solved, setSolved] = useState(false)
  const runId = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setKnobs(initialKnobs(stepIndex))
    setClicked(false)
    setTouched(false)
    setCompared(false)
    setRestored(false)
    setLast(null)
    setSolved(false)
  }

  const withAssets = isChallenge
  const shown = resources.filter((r) => withAssets || r.key !== 'assets')
  /** What the plan says, and what the cloud actually runs (they differ only during drift). */
  const planKnobs = isDrift ? safeKnobs : knobs
  const cloud: Knobs = isDrift ? { ...safeKnobs, db: !restored } : knobs
  const green = RISKY.every((k) => !knobs[k])
  const openCount = RISKY.filter((k) => cloud[k]).length

  const xOf = (key: ResKey) => g.x[key]
  const dists = MAIN.map((k) => xOf(k) - xOf('lb'))
  // The visitor stops just before the database, so the train never hides its state.
  const endDist = dists[dists.length - 1] - (38 * g.scale + 22)
  const reached = useReached(motion, [...dists.slice(0, -1), endDist])

  /** A visitor's request travels from the load balancer to the database. */
  const ride = (delay = 0) => {
    const id = ++runId.current
    motion.set(0)
    ;(async () => {
      if (delay && (!(await motion.wait(delay)) || id !== runId.current)) return
      if (!(await motion.goTo(dists[1], { duration: 650 })) || id !== runId.current) return
      if (!(await motion.wait(200)) || id !== runId.current) return
      await motion.goTo(endDist, { duration: 650, complete: true })
    })()
  }

  const startScene = useEffectEvent(() => {
    if (isInfra) ride(350)
    else if (isScan) {
      ++runId.current
      motion.set(0)
    } else {
      ++runId.current
      motion.set(endDist, { complete: true })
    }
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  const toggleKnob = (k: Knob) => {
    const next = { ...knobs, [k]: !knobs[k] }
    setKnobs(next)
    setTouched(true)
    onInspect(resourceOfKnob(k).key)
    if (isScan && RISKY.every((r) => !next[r])) ride()
    if (!isChallenge) return
    const closing = knobs[k]
    if (k === 'web') setLast(closing ? { tone: 'block', text: text.siteDown } : { tone: 'pass', text: text.siteBack })
    else if (k === 'assets')
      setLast(closing ? { tone: 'warn', text: text.imagesDown } : { tone: 'pass', text: text.imagesBack })
    else setLast(closing ? { tone: 'pass', text: text.closedOne } : { tone: 'warn', text: text.reopened })
    const done = next.web && next.assets && RISKY.every((r) => !next[r])
    if (done) {
      setSolved(true)
      setLast(null)
      onComplete()
      ride()
    } else if (k === 'web') {
      ++runId.current
      if (next.web) motion.set(endDist, { complete: true })
      else motion.set(0)
    }
  }

  /** What clicking a line of the plan (or a station) does on this step. */
  const rowAction = (r: Resource): 'toggle' | 'inspect' => {
    if (isChallenge && !solved) return 'toggle'
    if (isDoors && isRisky(r.knob)) return 'toggle'
    if (isScan && isRisky(r.knob) && knobs[r.knob]) return 'toggle'
    return 'inspect'
  }
  const isTargetRow = (r: Resource) =>
    rowAction(r) === 'toggle' && (isChallenge || isScan || (isDoors && !touched))

  const select = (r: Resource) => {
    if (rowAction(r) === 'toggle' && (isChallenge || isScan)) {
      toggleKnob(r.knob)
      return
    }
    onInspect(r.key)
    if (isInfra) setClicked(true)
  }

  // The scanner has not let the build through yet: nothing exists until the ride.
  const created = (r: Resource) => {
    if (!isScan && !isInfra) return true
    if (MAIN.includes(r.key)) return reached >= MAIN.indexOf(r.key)
    return reached >= 1
  }

  const stateOf = (r: Resource): StationState => {
    if (isRisky(r.knob) && cloud[r.knob] && (created(r) || isScan)) return 'blocked'
    if (r.knob === 'web' && !cloud.web) return 'blocked'
    if (r.knob === 'assets' && !cloud.assets) return 'idle'
    if (!created(r)) return 'idle'
    return inspected === r.key ? 'current' : 'reached'
  }

  const door = (r: Resource) => {
    const x = xOf(r.key)
    const bottom = yOf(r.key) - 20
    const open = cloud[r.knob]
    const risky = isRisky(r.knob)
    return (
      <g key={`door-${r.key}`} aria-hidden="true">
        {open ? (
          <path d={`M ${x} ${BAND_BOTTOM} V ${bottom}`} className={risky ? 'attack-path' : 'iac-door is-public'} />
        ) : (
          <g className="iac-door is-closed">
            <path d={`M ${x} ${BAND_BOTTOM} V ${CLOUD_TOP - 6}`} />
            <path className="iac-door-bar" d={`M ${x - 9} ${CLOUD_TOP - 3} H ${x + 9}`} />
          </g>
        )}
        {open && risky && (
          <g className="attack-badge">
            <circle cx={x + 17} cy={yOf(r.key) - 20} r="9" />
            <text className="attack-badge-mark" x={x + 17} y={yOf(r.key) - 15} textAnchor="middle" fontSize="13">
              !
            </text>
          </g>
        )}
      </g>
    )
  }

  const app = xOf('app')
  const branch = (to: ResKey) => {
    const dir = xOf(to) > app ? 1 : -1
    return `M ${app} ${ROW} L ${app + dir * (LOW - ROW)} ${LOW} H ${xOf(to)}`
  }

  const map = (
    <svg
      className="stage-svg iac-map"
      viewBox={`0 0 ${g.w} ${g.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={shown.map((r) => r.name[lang]).join(', ')}
    >
      <g aria-hidden="true">
        <rect className="iac-internet" x="16" y="12" width={g.w - 32} height={BAND_BOTTOM - 12} rx="15" />
        <text className="iac-internet-label" x={g.w / 2} y="32" textAnchor="middle">
          {text.internet[lang]}
        </text>
        <rect className="iac-cloud" x="16" y={CLOUD_TOP} width={g.w - 32} height={g.h - CLOUD_TOP - 6} rx="16" />
        <text className="iac-cloud-label" x={g.cloudLabel} y={CLOUD_TOP + 20} textAnchor="middle">
          {text.cloud[lang]}
        </text>
        {shown
          .filter((r) => !MAIN.includes(r.key))
          .map((r) => (
            <path key={`link-${r.key}`} d={branch(r.key)} className={`iac-link${created(r) ? ' is-on' : ''}`} />
          ))}
      </g>
      <Track d={`M ${xOf('lb')} ${ROW} H ${xOf('db')}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
      {shown.map(door)}
      {shown.map((r) => (
        <Station
          key={r.key}
          x={xOf(r.key)}
          y={yOf(r.key)}
          name={mapName(r, lang)}
          fontSize={g.font}
          color={COLOR}
          state={stateOf(r)}
          pressed={inspected === r.key}
          target={(isInfra && !clicked) || (isChallenge && !solved) || (isScan && isTargetRow(r))}
          ariaLabel={`${r.name[lang]}: ${r.role[lang]}`}
          onSelect={() => select(r)}
        />
      ))}
      <Train bindRef={motion.bindTrain} label={text.request[lang]} color={COLOR} scale={g.scale} />
    </svg>
  )

  // ---- The plan: one line per resource, saying who may get in ----
  const accessChip = (r: Resource, open: boolean) => {
    const risky = isRisky(r.knob)
    const tone = open ? (risky ? 'block' : 'line') : r.knob === 'web' ? 'block' : 'pass'
    return <span className={`chip chip-${tone}`}>{open ? text.everyone[lang] : r.closed[lang]}</span>
  }

  const planRows = PLAN_ORDER.filter((k) => shown.some((r) => r.key === k)).map(resourceOf)
  const planCard = (
    <InfoCard
      title={
        <>
          {isDoors && <Cue active={!touched} />} {text.plan[lang]}
        </>
      }
      chip={<span className="info-card-sub">{text.whoGetsIn[lang]}</span>}
    >
      {isDrift && <p className="info-note is-warn">{text.incident[lang]}</p>}
      <div className="plan-rows">
        {planRows.map((r) => {
          const open = planKnobs[r.knob]
          const flagged = isRisky(r.knob) && open && !isInfra
          const toggle = rowAction(r) === 'toggle'
          return (
            <button
              key={r.key}
              type="button"
              className={`plan-row${flagged ? ' is-flagged' : ''}${isTargetRow(r) ? ' is-target' : ''}${inspected === r.key ? ' is-marked' : ''}`}
              aria-pressed={toggle ? open : inspected === r.key}
              onClick={() => (toggle ? toggleKnob(r.knob) : select(r))}
            >
              <span className="plan-row-name">{r.line[lang]}</span>
              {accessChip(r, open)}
            </button>
          )
        })}
      </div>
    </InfoCard>
  )

  let sideCard: ReactNode = null
  if (isInfra) {
    sideCard = (
      <InfoCard title={text.pipeline[lang]}>
        <ol className="plain-steps">
          {text.pipelineSteps.map((s, i) => (
            <li key={i} className={reached >= i ? 'is-done' : ''}>
              {s[lang]}
            </li>
          ))}
        </ol>
        <Ask done={clicked}>{text.clickRes[lang]}</Ask>
      </InfoCard>
    )
  } else if (isDoors) {
    const open = RISKY.filter((k) => knobs[k])
    sideCard = (
      <InfoCard title={text.attacker[lang]} chip={<span className={`chip chip-${open.length ? 'block' : 'pass'}`}>{open.length} / 3</span>}>
        {!open.length && <p className="info-note">{text.allClosed[lang]}</p>}
        {open.map((k) => (
          <p key={k} className="verdict block">
            <span>
              <strong>{resourceOfKnob(k).line[lang]}</strong>
              {lang === 'fr' ? '\u00a0: ' : ': '}
              {attackerView[k][lang]}
            </span>
          </p>
        ))}
      </InfoCard>
    )
  } else if (isScan) {
    const flagged = RISKY.filter((k) => knobs[k])
    sideCard = (
      <InfoCard
        title={text.scanner[lang]}
        chip={<span className={`chip chip-${green ? 'pass' : 'block'}`}>{green ? text.buildDone[lang] : text.buildBlocked[lang]}</span>}
      >
        {!green && <Ask>{text.fixAsk[lang]}</Ask>}
        {green ? (
          <p className="verdict pass">{text.scanGreen[lang]}</p>
        ) : (
          <ul className="finding-list">
            {flagged.map((k) => (
              <li key={k}>{findings[k][lang]}</li>
            ))}
          </ul>
        )}
      </InfoCard>
    )
  } else if (isDrift) {
    sideCard = (
      <InfoCard title={text.compare[lang]} chip={<span className="chip chip-pass">{text.scanClean[lang]}</span>}>
        {restored ? (
          <p className="verdict pass">{text.driftFixed[lang]}</p>
        ) : (
          <>
            {compared && (
              <>
                <p className="verdict block">{text.gapFound[lang]}</p>
                <dl className="fact-list">
                  <dt>{text.inPlan[lang]}</dt>
                  <dd>{resourceOf('db').closed[lang]}</dd>
                  <dt>{text.inCloud[lang]}</dt>
                  <dd className="is-block">{text.everyone[lang]}</dd>
                </dl>
              </>
            )}
            <div className="ask-row">
              <Ask step={compared ? 2 : 1}>{compared ? text.runRestore[lang] : text.runCompare[lang]}</Ask>
              <button className="btn btn-tight primary is-cta" onClick={() => (compared ? setRestored(true) : setCompared(true))}>
                {compared ? text.restoreBtn[lang] : text.compareBtn[lang]}
              </button>
            </div>
          </>
        )}
      </InfoCard>
    )
  } else if (isChallenge) {
    const status = (label: Localized, ok: boolean, okText: Localized, badText: Localized, badTone: 'block' | 'warn') => (
      <div className="iac-status-row">
        <span>{label[lang]}</span>
        <span className={`chip chip-${ok ? 'pass' : badTone}`}>{ok ? okText[lang] : badText[lang]}</span>
      </div>
    )
    sideCard = (
      <InfoCard title={text.prodState[lang]}>
        {!solved && <Ask>{text.clickLineAsk[lang]}</Ask>}
        <div className="iac-status">
          {status(text.site, cloud.web, text.online, text.down, 'block')}
          {status(text.images, cloud.assets, text.shown, text.broken, 'warn')}
          <div className="iac-status-row">
            <span>{text.open[lang]}</span>
            <span className={`chip chip-${openCount ? 'block' : 'pass'}`}>{openCount} / 3</span>
          </div>
        </div>
        {(solved || last) && (
          <p className={`verdict ${solved ? 'pass' : last!.tone}`} aria-live="polite">
            {solved && <Icon name="check" />}
            {solved ? text.solved[lang] : last!.text[lang]}
          </p>
        )}
      </InfoCard>
    )
  }

  return (
    <div className="pipeline-stage break-stage iac-stage is-plain">
      {map}
      <div className="card-panes">
        {planCard}
        {sideCard}
      </div>
    </div>
  )
}
