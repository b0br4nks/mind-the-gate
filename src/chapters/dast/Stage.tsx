import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import { Tabs } from '../../components/ui/Tabs'
import type { Localized } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  accountPages,
  cases,
  checkName,
  checkReads,
  CHECKS,
  FIXES,
  fixText,
  probes,
  PROBES,
  publicPages,
  scanResult,
  STEP,
  text,
  type CheckKey,
  type FixKey,
  type ProbeKey,
  type ScanMode,
  type ScanResult,
} from './content'

const COLOR = 'var(--line-2)'
const WIDE = {
  w: 880,
  h: 136,
  y: 80,
  x0: 40,
  xs: { build: 150, staging: 360, prod: 800 },
  gateX: 580,
  half: 16,
  gateH: 54,
  font: 15,
  scale: 0.7,
  checks: [110, 225, 340, 455, 570, 685],
  checkProd: 810,
}
const NARROW = {
  w: 560,
  h: 128,
  y: 76,
  x0: 22,
  xs: { build: 90, staging: 230, prod: 500 },
  gateX: 370,
  half: 12,
  gateH: 46,
  font: 14,
  scale: 0.55,
  checks: [62, 136, 210, 284, 358, 432],
  checkProd: 512,
}

type View = 'left' | 'right'
type Verdict = { ok: boolean; text: Localized }
interface Hunt {
  i: number
  found: CheckKey[]
  last: Verdict | null
  done: boolean
}
const freshHunt: Hunt = { i: 0, found: [], last: null, done: false }

const sameSet = (a: FixKey[], b: FixKey[]) => a.length === b.length && a.every((x) => b.includes(x))

export function DastStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()

  const isProbe = stepIndex === STEP.probe
  const isScan = stepIndex === STEP.scan
  const isLogin = stepIndex === STEP.login
  const isFix = stepIndex === STEP.fix
  const isChallenge = stepIndex === STEP.challenge

  const [sent, setSent] = useState<ProbeKey[]>([])
  const [mode, setMode] = useState<ScanMode>('baseline')
  const [triedFull, setTriedFull] = useState(false)
  const [login, setLogin] = useState(false)
  const [fixes, setFixes] = useState<FixKey[]>([])
  const [scanned, setScanned] = useState<FixKey[] | null>(null)
  const [gate, setGate] = useState<GateTone>(isFix ? 'block' : 'idle')
  const [hunt, setHunt] = useState<Hunt>(freshHunt)
  const [view, setView] = useState<View>(isFix ? 'right' : 'left')
  const runId = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setSent([])
    setMode('baseline')
    setTriedFull(false)
    setLogin(false)
    setFixes([])
    setScanned(null)
    setGate(isFix ? 'block' : 'idle')
    setHunt(freshHunt)
    setView(isFix ? 'right' : 'left')
  }

  const dist = (x: number) => x - g.x0
  // The train waits just before staging, so the findings badge stays visible.
  const stagingStop = dist(g.xs.staging) - (38 * g.scale + 22)
  const blockAt = dist(g.gateX) - g.half - 38 * g.scale - 4
  const endDist = isChallenge ? dist(g.checkProd) : dist(g.xs.prod)
  const stops = isChallenge ? [...g.checks, g.checkProd].map(dist) : [dist(g.xs.build), stagingStop, endDist]
  const reached = useReached(motion, stops)

  /** The train leaves staging, the gate applies the scan's verdict, then on to production unless it blocks. */
  const runGate = (tone: GateTone, delay = 0) => {
    const id = ++runId.current
    motion.set(stagingStop)
    ;(async () => {
      if (!(await motion.wait(delay)) || id !== runId.current) return
      if (!(await motion.goTo(blockAt, { duration: 600 })) || id !== runId.current) return
      setGate(tone)
      if (tone === 'block') return
      if (!(await motion.wait(350)) || id !== runId.current) return
      await motion.goTo(endDist, { duration: 900, complete: true })
    })()
  }

  const startScene = useEffectEvent(() => {
    if (isProbe) {
      const id = ++runId.current
      motion.set(0)
      ;(async () => {
        if (!(await motion.wait(300)) || id !== runId.current) return
        await motion.goTo(stagingStop, { duration: 1100 })
      })()
    } else if (isScan) runGate(scanResult('baseline').tone, 400)
    else if (isFix) {
      ++runId.current
      motion.set(blockAt)
    } else {
      ++runId.current
      motion.set(isChallenge ? 0 : stagingStop)
    }
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  // ---- Step actions ----
  const send = (k: ProbeKey) => {
    onInspect('staging')
    if (!sent.includes(k)) setSent([...sent, k])
  }

  const pickMode = (m: ScanMode) => {
    if (m === mode && gate !== 'idle') return
    setMode(m)
    if (m === 'full') setTriedFull(true)
    setGate('idle')
    runGate(scanResult(m).tone)
  }

  const toggleFix = (f: FixKey) => setFixes(fixes.includes(f) ? fixes.filter((x) => x !== f) : [...fixes, f])

  const rerun = () => {
    setScanned(fixes)
    setGate('idle')
    runGate(scanResult('full', { fixes }).tone)
  }

  const caseNow = cases[hunt.i]
  const caseSolved = isChallenge && hunt.found.includes(caseNow.check) && !!hunt.last?.ok

  const pickCheck = (k: CheckKey) => {
    onInspect(k)
    if (!isChallenge || hunt.done || caseSolved) return
    if (k === caseNow.check) {
      setHunt({ ...hunt, found: [...hunt.found, k], last: { ok: true, text: caseNow.why } })
    } else {
      setHunt({
        ...hunt,
        last: { ok: false, text: { fr: `${checkReads[k].fr} ${text.notHere.fr}`, en: `${checkReads[k].en} ${text.notHere.en}` } },
      })
    }
  }

  const nextCase = () => {
    if (hunt.i + 1 < cases.length) {
      setHunt({ ...hunt, i: hunt.i + 1, last: null })
      return
    }
    setHunt({ ...hunt, done: true })
    onComplete()
    const id = ++runId.current
    motion.set(0)
    ;(async () => {
      if (!(await motion.wait(200)) || id !== runId.current) return
      await motion.goTo(endDist, { duration: 1600, complete: true })
    })()
  }

  // ---- The map ----
  const pipelineStation = (k: 'build' | 'staging' | 'prod', i: number): StationState => {
    if (reached < i) return 'idle'
    return inspected === k ? 'current' : 'reached'
  }

  const pipelineMap = (
    <svg
      className="stage-svg history-track is-gated dast-map"
      viewBox={`0 0 ${g.w} ${g.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={[text.build, text.staging, text.dast, text.prod].map((t) => t[lang]).join(', ')}
    >
      <Track d={`M ${g.x0} ${g.y} H ${g.xs.prod}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
      <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
      <Gate x={g.gateX} y={g.y} tone={gate} half={g.half} height={g.gateH} />
      <text className="dast-gate-label" x={g.gateX} y={g.y - g.gateH - 14} textAnchor="middle" aria-hidden="true">
        {text.dast[lang]}
      </text>
      {(['build', 'staging', 'prod'] as const).map((k, i) => (
        <Station
          key={k}
          x={g.xs[k]}
          y={g.y}
          name={text[k][lang]}
          fontSize={g.font}
          color={COLOR}
          state={pipelineStation(k, i)}
          pressed={inspected === k}
          ariaLabel={`${text[k][lang]}: ${text.stationRole[k][lang]}`}
          onSelect={() => onInspect(k)}
        />
      ))}
      {isProbe && sent.length > 0 && (
        <g className="attack-badge" aria-hidden="true">
          <circle cx={g.xs.staging + 17} cy={g.y - 20} r="10" />
          <text className="attack-badge-mark" x={g.xs.staging + 17} y={g.y - 15} textAnchor="middle" fontSize="13">
            {sent.length}
          </text>
        </g>
      )}
      <Train bindRef={motion.bindTrain} label={isFix ? 'v1.5.1' : text.version[lang]} color={COLOR} scale={g.scale} />
    </svg>
  )

  const checkMap = (
    <svg
      className="stage-svg history-track dast-map"
      viewBox={`0 0 ${g.w} ${g.h - 16}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={CHECKS.map((k) => checkName[k][lang]).join(', ')}
    >
      <Track
        d={`M ${g.x0} ${g.y - 16} H ${g.checkProd}`}
        color={COLOR}
        bindPath={motion.bindPath}
        bindFill={motion.bindFill}
      />
      <rect x={g.x0 - 9} y={g.y - 25} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
      {CHECKS.map((k, i) => (
        <Station
          key={k}
          x={g.checks[i]}
          y={g.y - 16}
          name={checkName[k][lang]}
          fontSize={g.font - 1}
          color={COLOR}
          state={hunt.found.includes(k) || (hunt.done && reached >= i) ? 'reached' : 'idle'}
          pressed={inspected === k}
          target={!hunt.done && !caseSolved}
          ariaLabel={`${checkName[k][lang]}: ${checkReads[k][lang]}`}
          onSelect={() => pickCheck(k)}
        />
      ))}
      <Station
        x={g.checkProd}
        y={g.y - 16}
        name={text.prod[lang]}
        fontSize={g.font - 1}
        color={COLOR}
        state={hunt.done && reached >= CHECKS.length ? 'reached' : 'idle'}
      />
      <Train bindRef={motion.bindTrain} label="v1.6.0" color={COLOR} scale={g.scale} />
    </svg>
  )

  // ---- Panes ----
  const resultPane = (r: ScanResult, title: string, note?: ReactNode, action?: ReactNode) => (
    <section className="pane" aria-label={title}>
      <header className="pane-head is-plain">
        <span>{title}</span>
        {action ?? <span className={`chip chip-${r.tone}`}>{text.tone[r.tone][lang]}</span>}
      </header>
      {note}
      <div className="pane-body log-rows is-plain">
        {r.found.length === 0 && <div className="log-row log-ok">{text.clean[lang]}</div>}
        {r.found.map((al) => (
          <div key={al.key} className={`log-row program-row ${al.blocks ? 'is-sink' : 'is-source'}`}>
            <span className="row-text">{al.name[lang]}</span>
            <span className="row-tag">{(al.blocks ? text.blocks : text.reported)[lang]}</span>
          </div>
        ))}
      </div>
    </section>
  )

  let left: ReactNode = null
  let right: ReactNode = null
  let leftLabel = ''
  let rightLabel = ''
  let controls: ReactNode = null

  if (isProbe) {
    leftLabel = text.responsesShort[lang]
    rightLabel = text.report[lang]
    left = (
      <div className="card-panes is-stacked" aria-live="polite">
        {sent.length === 0 ? (
          <InfoCard title={text.responses[lang]}>
            <Ask>{text.sendAsk[lang]}</Ask>
          </InfoCard>
        ) : (
          // The latest visit comes first, so its answer is always in view.
          [...sent].reverse().map((k) => (
            <InfoCard key={k} title={probes[k].label[lang]}>
              <p>{probes[k].answer[lang]}</p>
              <p className="info-note">{probes[k].explain[lang]}</p>
            </InfoCard>
          ))
        )}
      </div>
    )
    right = (
      <section className="pane" aria-label={text.report[lang]}>
        <header className="pane-head is-plain">
          <span>{text.report[lang]}</span>
          <span className={`chip chip-${sent.length ? 'block' : 'pass'}`}>
            {sent.length} / {PROBES.length}
          </span>
        </header>
        <p className="pane-note">{text.sastReport[lang]}</p>
        <div className="pane-body dast-findings">
          {sent.length === 0 && <p className="dast-empty">{text.noneYet[lang]}</p>}
          {sent.map((k) => (
            <div key={k} className="dast-finding">
              <span className="dast-finding-dot" aria-hidden="true" />
              <span>{probes[k].finding[lang]}</span>
            </div>
          ))}
          {sent.length === PROBES.length && <p className="dast-summary">{text.allFound[lang]}</p>}
        </div>
      </section>
    )
    controls = (
      <div className="token-row" role="group" aria-label={text.requests[lang]}>
        <Cue active={sent.length === 0} />
        {PROBES.map((k) => (
          <button key={k} type="button" className="btn token" aria-pressed={sent.includes(k)} onClick={() => send(k)}>
            {probes[k].label[lang]}
          </button>
        ))}
      </div>
    )
  } else if (isScan) {
    leftLabel = text.resultsShort[lang]
    rightLabel = text.rulesShort[lang]
    left = resultPane(
      scanResult(mode),
      text.results[lang],
      <p className={`pane-note${mode === 'full' ? ' is-warn' : ''}`}>
        {(mode === 'full' ? text.fullNote : text.baselineNote)[lang]}
      </p>,
    )
    right = (
      <div className="card-panes is-stacked">
        <InfoCard title={text.rules[lang]}>
          <dl className="fact-list">
            <dt>{text.noAlert[lang]}</dt>
            <dd>{text.noAlertDo[lang]}</dd>
            <dt>{text.reportedOnly[lang]}</dt>
            <dd>{text.reportedDo[lang]}</dd>
            <dt>{text.blockingAlert[lang]}</dt>
            <dd className="is-block">{text.blockingDo[lang]}</dd>
          </dl>
          <p className="info-note">{text.rulesNote[lang]}</p>
        </InfoCard>
      </div>
    )
    controls = (
      <div className="token-row" role="group" aria-label={text.scanType[lang]}>
        <Cue active={!triedFull} />
        {(['baseline', 'full'] as const).map((m) => (
          <button key={m} type="button" className="btn token" aria-pressed={mode === m} onClick={() => pickMode(m)}>
            {text[m][lang]}
          </button>
        ))}
      </div>
    )
  } else if (isLogin) {
    leftLabel = text.pagesShort[lang]
    rightLabel = text.resultsShort[lang]
    left = (
      <div className="card-panes is-stacked" aria-live="polite">
        <InfoCard
          title={text.pages[lang]}
          chip={<span className="chip chip-line">{publicPages.length + (login ? accountPages.length : 0)}</span>}
        >
          <div className="name-chips">
            {publicPages.map((p) => (
              <span key={p.en} className="name-chip">
                {p[lang]}
              </span>
            ))}
            {login &&
              accountPages.map((p) => (
                <span key={p.en} className="name-chip is-new">
                  {p[lang]}
                </span>
              ))}
          </div>
          <p className="info-note">{(login ? text.loginNote : text.loginOff)[lang]}</p>
        </InfoCard>
      </div>
    )
    right = resultPane(scanResult('full', { login }), text.results[lang])
    controls = (
      <div className="token-row" role="group" aria-label={text.account[lang]}>
        <Cue active={!login} />
        <button type="button" className="btn token" aria-pressed={!login} onClick={() => setLogin(false)}>
          {text.noAccount[lang]}
        </button>
        <button type="button" className="btn token" aria-pressed={login} onClick={() => setLogin(true)}>
          <span className="label-long">{text.withAccount[lang]}</span>
          <span className="label-short">{text.withAccountShort[lang]}</span>
        </button>
      </div>
    )
  } else if (isFix) {
    const r = scanResult('full', { fixes: scanned ?? [] })
    const dirty = fixes.length > 0 && !(scanned && sameSet(scanned, fixes))
    leftLabel = text.fixes[lang]
    rightLabel = text.lastScan[lang]
    left = (
      <section className="pane" aria-label={text.fixes[lang]}>
        <header className="pane-head is-plain">
          <span>{text.fixes[lang]}</span>
          <span className={`chip chip-${fixes.length === FIXES.length ? 'pass' : 'warn'}`}>
            {fixes.length} / {FIXES.length}
          </span>
        </header>
        <div className="pane-body log-rows is-plain">
          {FIXES.map((f) => {
            const on = fixes.includes(f)
            return (
              <div key={f} className={`log-row program-row${on ? ' is-add' : ''}`}>
                <span className="row-text">{(on ? fixText[f].after : fixText[f].before)[lang]}</span>
                {on && <span className="row-tag">{text.fixed[lang]}</span>}
              </div>
            )
          })}
        </div>
      </section>
    )
    right = resultPane(
      r,
      text.lastScan[lang],
      scanned && (
        <p className={`pane-note is-${r.tone}`} aria-live="polite">
          {text.verdict[r.tone][lang]}
        </p>
      ),
      <span className="toolbar-cue pane-cta">
        {dirty && <Cue />}
        <button className={`btn btn-tight${dirty ? ' primary is-cta' : ''}`} disabled={fixes.length === 0} onClick={rerun}>
          <span className="label-long">{text.rerun[lang]}</span>
          <span className="label-short">{text.rerunShort[lang]}</span>
        </button>
      </span>,
    )
    controls = (
      <div className="toggle-row" role="group" aria-label={text.fixes[lang]}>
        <Cue active={fixes.length === 0} />
        {FIXES.map((f) => {
          const on = fixes.includes(f)
          return (
            <button
              key={f}
              type="button"
              className={`btn btn-tight${on ? ' is-on' : ' is-cta'}`}
              aria-pressed={on}
              onClick={() => toggleFix(f)}
            >
              {text.fixLabel[f][lang]}
            </button>
          )
        })}
      </div>
    )
  }

  if (isChallenge) {
    return (
      <div className="pipeline-stage break-stage dast-stage is-challenge is-plain">
        {checkMap}
        <div className="console challenge">
          {hunt.done ? (
            <div className="challenge-body">
              <p className="verdict pass">
                <Icon name="check" /> {text.solved[lang]}
              </p>
            </div>
          ) : (
            <div className="challenge-body">
              <div className="place-row">
                <span className="console-title">
                  {text.problem[lang]} {hunt.i + 1} / {cases.length}
                </span>
                <span className="chip chip-line">{hunt.found.length} / {cases.length}</span>
              </div>
              <p className="challenge-prompt">{caseNow.problem[lang]}</p>
              {!caseSolved && <Ask>{text.pickStation[lang]}</Ask>}
              {hunt.last && (
                <p className={`verdict ${hunt.last.ok ? 'pass' : 'block'}`} aria-live="polite">
                  {hunt.last.text[lang]}
                </p>
              )}
              {caseSolved && (
                <button className="btn primary is-cta" onClick={nextCase}>
                  {hunt.i + 1 < cases.length ? text.nextCase[lang] : text.finish[lang]}
                  <Icon name="right" size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="pipeline-stage break-stage dast-stage is-plain">
      {pipelineMap}
      {controls && !compact && <div className="fix-bar">{controls}</div>}
      {compact ? (
        <div className="break-panes is-single">
          <div className="pane-switch-row">
            <Tabs
              label={leftLabel}
              value={view}
              options={[
                { value: 'left' as View, label: leftLabel },
                { value: 'right' as View, label: rightLabel },
              ]}
              onChange={setView}
            />
            {controls}
          </div>
          {view === 'left' ? left : right}
        </div>
      ) : (
        <div className="break-panes">
          {left}
          {right}
        </div>
      )}
    </div>
  )
}
