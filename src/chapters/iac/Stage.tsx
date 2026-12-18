import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { Tabs } from '../../components/ui/Tabs'
import type { LogLine } from '../../data/stacks'
import type { Lang, Localized } from '../../i18n/strings'
import { useCompact } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  attackerView,
  checkovOutput,
  driftApply,
  driftPlan,
  mainTf,
  openKnobs,
  planOutput,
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
/** The request line (load balancer, app, database) and the row of buckets below it. */
const ROW = 126
const LOW = 192
const BAND_BOTTOM = 42
const CLOUD_TOP = 64
const MAIN: ResKey[] = ['lb', 'app', 'db']

type View = 'file' | 'side'
type Verdict = { tone: 'pass' | 'warn' | 'block'; text: Localized }

const isRisky = (k: Knob): k is Risky => (RISKY as Knob[]).includes(k)
const yOf = (key: ResKey) => (key === 'assets' || key === 'invoices' ? LOW : ROW)
/** The app's label is kept short so the branches to the buckets clear it. */
const mapName = (r: Resource, lang: Lang) => (r.key === 'app' ? 'App' : r.name[lang])

function initialKnobs(stepIndex: number): Knobs {
  return stepIndex === STEP.scan || stepIndex === STEP.challenge ? openKnobs : safeKnobs
}

export function IacStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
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
  const [planned, setPlanned] = useState(false)
  const [applied, setApplied] = useState(false)
  const [last, setLast] = useState<Verdict | null>(null)
  const [solved, setSolved] = useState(false)
  const [view, setView] = useState<View>(isScan || isChallenge ? 'file' : 'side')
  const runId = useRef(0)
  const fileBody = useRef<HTMLDivElement>(null)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setKnobs(initialKnobs(stepIndex))
    setClicked(false)
    setTouched(false)
    setPlanned(false)
    setApplied(false)
    setLast(null)
    setSolved(false)
    setView(isScan || isChallenge ? 'file' : 'side')
  }

  const withAssets = isChallenge
  const shown = resources.filter((r) => withAssets || r.key !== 'assets')
  /** What the file says, and what the cloud actually runs (they differ only during drift). */
  const fileKnobs = isDrift ? safeKnobs : knobs
  const cloud: Knobs = isDrift ? { ...safeKnobs, db: !applied } : knobs
  const lines = mainTf(fileKnobs, withAssets)
  const green = RISKY.every((k) => !knobs[k])
  const openCount = RISKY.filter((k) => cloud[k]).length

  const xOf = (key: ResKey) => g.x[key]
  const dists = MAIN.map((k) => xOf(k) - xOf('lb'))
  // The request stops just before the database, so the train never hides its state.
  const endDist = dists[dists.length - 1] - (38 * g.scale + 22)
  const reached = useReached(motion, [...dists.slice(0, -1), endDist])

  /** A request travels from the load balancer to the database. */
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

  // Bring the inspected resource's block into view in main.tf.
  useEffect(() => {
    const body = fileBody.current
    const row = body?.querySelector<HTMLElement>(`[data-res="${inspected}"]`)
    if (!body || !row) return
    const top = row.offsetTop - 6
    if (top < body.scrollTop || top > body.scrollTop + body.clientHeight - 60) {
      body.scrollTop = top
    }
  }, [inspected, view, stepIndex])

  const inspect = (key: ResKey) => {
    if (isChallenge && !solved) {
      toggleKnob(resourceOf(key).knob)
      if (compact) setView('file')
      return
    }
    onInspect(key)
    if (isInfra) setClicked(true)
    if (compact) setView('file')
  }

  const toggleKnob = (k: Knob) => {
    const next = { ...knobs, [k]: !knobs[k] }
    setKnobs(next)
    setTouched(true)
    // While scanning, move on to the next flagged block once a line is fixed.
    const nextFlag = isScan ? RISKY.find((r) => next[r]) : undefined
    onInspect(resourceOfKnob(nextFlag ?? k).key)
    if (isScan && !nextFlag) ride()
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

  const runPlan = () => setPlanned(true)
  const runApply = () => setApplied(true)

  const onRowKey = (e: KeyboardEvent, k: Knob) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggleKnob(k)
    }
  }

  // The scanner has not let apply through yet: nothing exists until the ride.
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
        <text className={`iac-port${open && risky ? ' is-open' : ''}`} x={x + 8} y={BAND_BOTTOM + 15}>
          {r.port}
        </text>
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
      <Track
        d={`M ${xOf('lb')} ${ROW} H ${xOf('db')}`}
        color={COLOR}
        bindPath={motion.bindPath}
        bindFill={motion.bindFill}
      />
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
          target={(isInfra && !clicked) || (isChallenge && !solved)}
          ariaLabel={`${r.name[lang]}: ${r.role[lang]}`}
          onSelect={() => inspect(r.key)}
        />
      ))}
      <Train bindRef={motion.bindTrain} label={text.request[lang]} color={COLOR} scale={g.scale} />
    </svg>
  )

  const logRows = (rows: LogLine[]) => (
    <div className="pane-body log-rows" role="log">
      {rows.map((l, i) => (
        <div key={i} className={`log-row log-${l.tone ?? 'muted'}`}>
          {l.text || ' '}
        </div>
      ))}
    </div>
  )

  const verdictNote = (solved || last) && (
    <p className={`pane-note is-${solved ? 'pass' : last!.tone}`} aria-live="polite">
      {solved ? text.solved[lang] : last!.text[lang]}
    </p>
  )

  const rowClass = (l: (typeof lines)[number]) => {
    const parts = ['snippet-row']
    const k = l.knob
    const flagged = !!k && isRisky(k) && fileKnobs[k] && !isInfra
    if (k && clickable(k)) parts.push('is-pickable')
    if (k && clickable(k) && (isScan || isChallenge)) parts.push('is-target')
    if (flagged) parts.push('is-sink')
    else if (l.res && l.res === inspected) parts.push('is-marked-soft')
    return parts.join(' ')
  }
  function clickable(k: Knob) {
    if (isScan) return isRisky(k) && knobs[k]
    if (isChallenge) return !solved
    return isDoors && isRisky(k)
  }

  /** Index of the first line of each block, used to scroll the inspected block into view. */
  const firstRows = new Set(shown.map((r) => lines.findIndex((l) => l.res === r.key)))
  /** After the first step, the lines around each setting are folded so the whole file fits. */
  const folded = !isInfra
  const visible = lines.flatMap((l, i) =>
    folded && l.fold ? (lines[i - 1]?.fold ? [] : [{ l: { text: '  …', res: l.res }, i, isFold: true }]) : [{ l, i, isFold: false }],
  )
  const filePane = (
    <section className="pane" aria-label={text.file[lang]}>
      <header className="pane-head">
        <Icon name="steps" size={16} />
        <span>{text.file[lang]}</span>
      </header>
      {isScan && !green && <Ask className="pane-note">{text.fixAsk[lang]}</Ask>}
      {isChallenge && !solved && <Ask className="pane-note">{text.clickLineAsk[lang]}</Ask>}
      {isChallenge && compact && verdictNote}
      {isDrift && <p className="pane-note is-warn">{text.incident[lang]}</p>}
      <div className="pane-body" ref={fileBody}>
        <pre className="snippet-code is-wrap">
          {visible.map(({ l, i, isFold }) => {
            const k = l.knob
            const active = !!k && clickable(k)
            return (
              <span
                key={i}
                className={`${rowClass(l)}${isFold ? ' is-fold' : ''}`}
                data-res={firstRows.has(i) ? l.res : undefined}
                role={active ? 'button' : undefined}
                tabIndex={active ? 0 : undefined}
                onClick={active ? () => toggleKnob(k) : l.res ? () => onInspect(l.res!) : undefined}
                onKeyDown={active ? (e) => onRowKey(e, k) : undefined}
              >
                <span className="snippet-n" aria-hidden="true">
                  {isFold ? '' : i + 1}
                </span>
                {l.text || ' '}
                {'\n'}
              </span>
            )
          })}
        </pre>
      </div>
    </section>
  )

  let sidePane = null
  let sideLabel: string = text.terminal[lang]
  if (isInfra) {
    sidePane = (
      <section className="pane" aria-label={text.terminal[lang]}>
        <header className="pane-head">
          <Icon name="terminal" size={16} />
          <span>{text.terminal[lang]}</span>
        </header>
        <Ask className="pane-note" done={clicked}>
          {text.clickRes[lang]}
        </Ask>
        {logRows(planOutput)}
      </section>
    )
  } else if (isDoors) {
    sideLabel = compact ? text.attackerShort[lang] : text.attacker[lang]
    const open = RISKY.filter((k) => knobs[k])
    sidePane = (
      <section className="pane" aria-label={text.attacker[lang]}>
        <header className="pane-head">
          <Icon name="terminal" size={16} />
          <span>{text.attacker[lang]}</span>
          <span className={`chip chip-${open.length ? 'block' : 'pass'}`}>
            {open.length} / {RISKY.length}
          </span>
        </header>
        {!open.length && <p className="pane-note is-pass">{text.allClosed[lang]}</p>}
        <div className="pane-body log-rows" role="log">
          {open.map((k) => (
            <div key={k} className="log-group">
              {attackerView[k].lines.map((l, i) => (
                <div key={i} className={`log-row log-${l.tone ?? 'muted'}`}>
                  {l.text}
                </div>
              ))}
              <p className="log-explain">{attackerView[k].explain[lang]}</p>
            </div>
          ))}
        </div>
      </section>
    )
  } else if (isScan) {
    sideLabel = compact ? 'checkov' : text.scanner[lang]
    sidePane = (
      <section className="pane" aria-label={text.scanner[lang]}>
        <header className="pane-head">
          <Icon name="terminal" size={16} />
          <span>{text.scanner[lang]} · checkov</span>
          <span className={`chip chip-${green ? 'pass' : 'block'}`}>
            {green ? text.applyDone[lang] : text.applyBlocked[lang]}
          </span>
        </header>
        {green && <p className="pane-note is-pass">{text.scanGreen[lang]}</p>}
        {logRows(checkovOutput(knobs, lines))}
      </section>
    )
  } else if (isDrift) {
    sidePane = (
      <section className="pane" aria-label={text.terminal[lang]}>
        <header className="pane-head">
          <Icon name="terminal" size={16} />
          <span>{text.terminal[lang]}</span>
          <span className="chip chip-pass">{text.checkovClean[lang]}</span>
        </header>
        <div className="pane-body">
          {applied ? (
            <p className="pane-note is-pass">{text.driftFixed[lang]}</p>
          ) : (
            <div className="pane-note iac-ask-row">
              <Ask step={planned ? 2 : 1}>{planned ? text.runApply[lang] : text.runPlan[lang]}</Ask>
              <button className="btn btn-tight primary is-cta" onClick={planned ? runApply : runPlan}>
                {planned ? text.apply[lang] : text.plan[lang]}
              </button>
            </div>
          )}
          <div className="log-rows" role="log">
            {[...(planned ? driftPlan : [{ text: '$', tone: 'cmd' as const }]), ...(applied ? driftApply : [])].map((l, i) => (
              <div key={i} className={`log-row log-${l.tone ?? 'muted'}`}>
                {l.text}
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  } else if (isChallenge) {
    sideLabel = compact ? text.prodShort[lang] : text.prodState[lang]
    const status = (label: Localized, ok: boolean, okText: Localized, badText: Localized, badTone: 'block' | 'warn') => (
      <div className="iac-status-row">
        <span>{label[lang]}</span>
        <span className={`chip chip-${ok ? 'pass' : badTone}`}>{ok ? okText[lang] : badText[lang]}</span>
      </div>
    )
    sidePane = (
      <section className="pane" aria-label={text.prodState[lang]}>
        <header className="pane-head">
          <Icon name="map" size={16} />
          <span>{text.prodState[lang]}</span>
        </header>
        {verdictNote}
        <div className="pane-body iac-status">
          {status(text.site, cloud.web, text.online, text.down, 'block')}
          {status(text.images, cloud.assets, text.shown, text.broken, 'warn')}
          <div className="iac-status-row">
            <span>{text.open[lang]}</span>
            <span className={`chip chip-${openCount ? 'block' : 'pass'}`}>
              {openCount} / {RISKY.length}
            </span>
          </div>
        </div>
      </section>
    )
  }

  const tokens = isDoors && (
    <div className="token-row" role="group" aria-label={text.values[lang]}>
      <Cue active={!touched} />
      {RISKY.map((k) => (
        <button key={k} type="button" className="btn token" aria-pressed={knobs[k]} onClick={() => toggleKnob(k)}>
          <span className="label-long">{text.knobLabel[k][lang]}</span>
          <span className="label-short">{text.knobShort[k][lang]}</span>
        </button>
      ))}
    </div>
  )

  return (
    <div className="pipeline-stage break-stage iac-stage">
      {map}
      {tokens && !compact && <div className="fix-bar">{tokens}</div>}
      {compact ? (
        <div className="break-panes is-single">
          <div className="pane-switch-row">
            <Tabs
              label={text.file[lang]}
              value={view}
              options={[
                { value: 'file' as View, label: 'main.tf' },
                { value: 'side' as View, label: sideLabel },
              ]}
              onChange={setView}
            />
            {tokens}
          </div>
          {view === 'file' ? filePane : sidePane}
        </div>
      ) : (
        <div className="break-panes">
          {filePane}
          {sidePane}
        </div>
      )}
    </div>
  )
}
