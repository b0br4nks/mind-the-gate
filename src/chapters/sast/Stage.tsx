import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Tabs } from '../../components/ui/Tabs'
import { useNarrowStage } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  findings,
  fixedSink,
  NOISE_FLAGGED,
  noiseProgram,
  ordersProgram,
  PAYLOADS,
  results,
  searchProgram,
  SINK,
  STEP,
  suppressNote,
  text,
  triageLabel,
  triageOutcome,
  TRIAGES,
  typed,
  understood,
  type Payload,
  type Triage,
} from './content'

const COLOR = 'var(--line-2)'

type StationKey = 'commit' | 'sast' | 'tests' | 'prod'
const WIDE = { w: 880, h: 114, y: 60, x0: 40, xs: { commit: 120, sast: 330, tests: 570, prod: 790 }, gateX: 440, font: 15, scale: 0.7, gate: 16, gateH: 54 }
const NARROW = { w: 560, h: 110, y: 56, x0: 22, xs: { commit: 66, sast: 200, tests: 370, prod: 510 }, gateX: 282, font: 15, scale: 0.55, gate: 12, gateH: 46 }

type View = 'code' | 'side'
/** One row of the program pane: a step in plain words, with an optional tag on the left. */
type Row = { key: string; text: string; cls: string; tag?: string }

interface Hunt {
  done: number[]
  last: { ok: boolean; text: string } | null
}
const freshHunt: Hunt = { done: [], last: null }

export function SastStage({ lang, stepIndex, replayToken, paused, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const sep = ' · '

  const isInject = stepIndex === STEP.inject
  const isScan = stepIndex === STEP.scan
  const isFix = stepIndex === STEP.fix
  const isNoise = stepIndex === STEP.noise
  const isChallenge = stepIndex === STEP.challenge

  const [payload, setPayload] = useState<Payload>('normal')
  const [fixed, setFixed] = useState(false)
  const [triage, setTriage] = useState<Triage | null>(null)
  const [hunt, setHunt] = useState<Hunt>(freshHunt)
  const [gate, setGate] = useState<GateTone>('idle')
  const [view, setView] = useState<View>('code')
  const [arrived, setArrived] = useState(false)
  const runId = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setPayload(isFix ? 'attack' : 'normal')
    setFixed(false)
    setTriage(null)
    setHunt(freshHunt)
    setGate('idle')
    setView('code')
    setArrived(false)
  }

  const dist = (x: number) => x - g.x0
  const stationKeys: StationKey[] = isInject ? ['commit', 'tests', 'prod'] : ['commit', 'sast', 'tests', 'prod']
  const reached = useReached(
    motion,
    stationKeys.map((k) => dist(g.xs[k])),
  )
  const blockAt = g.gateX - g.gate - 30 - g.x0

  /** Sends the train from the change: to production if the analysis passes, otherwise to the gate. */
  async function ride(outcome: GateTone) {
    const id = ++runId.current
    motion.set(0)
    if (!(await motion.wait(300)) || id !== runId.current) return
    setGate('idle')
    setArrived(false)
    if (outcome === 'block') {
      if (!(await motion.goTo(blockAt)) || id !== runId.current) return
      setGate('block')
      return
    }
    if (outcome !== 'idle') {
      if (!(await motion.goTo(blockAt)) || id !== runId.current) return
      setGate(outcome)
    }
    if ((await motion.goTo(dist(g.xs.prod))) && id === runId.current) setArrived(true)
  }

  const startScene = useEffectEvent(() => {
    ride(isInject ? 'idle' : 'block')
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  const toggleFix = (on: boolean) => {
    if (on === fixed) return
    setFixed(on)
    ride(on ? 'pass' : 'block')
  }

  const pickTriage = (t: Triage) => {
    if (triage === 'fp' || triage === 'disable') return
    setTriage(t)
    if (t !== 'param') ride(t === 'fp' ? 'pass' : 'warn')
  }

  const decide = (i: number, real: boolean) => {
    if (hunt.done.includes(i)) return
    const f = findings[i]
    if (f.real !== real) {
      setHunt({ ...hunt, last: { ok: false, text: f.wrong[lang] } })
      return
    }
    const done = [...hunt.done, i]
    setHunt({ done, last: { ok: true, text: f.right[lang] } })
    if (done.length === findings.length) {
      ride('pass')
      onComplete()
    }
  }

  // The program on the left, step by step, with the steps the analysis cares about marked.
  const marking = stepIndex >= STEP.scan
  const page = isChallenge ? text.ordersPage[lang] : text.searchPage[lang]
  const rows: Row[] = []
  if (isChallenge) {
    ordersProgram.forEach((s, i) => {
      const done = hunt.done.includes(i)
      const flagged = i < findings.length
      rows.push({
        key: `o${i}`,
        text: `${i + 1}. ${s.text[lang]}`,
        cls: !flagged ? '' : done ? ' is-ok' : ' is-sink',
        tag: !flagged ? undefined : done ? (findings[i].real ? text.fixedTag[lang] : text.note[lang]) : text.alertTag[lang],
      })
    })
  } else if (isNoise) {
    noiseProgram.forEach((s, i) => {
      if (i === NOISE_FLAGGED && triage === 'fp') rows.push({ key: 'note', text: suppressNote[lang], cls: ' is-add', tag: text.note[lang] })
      const flagged = i === NOISE_FLAGGED && !triage
      rows.push({ key: `n${i}`, text: `${i + 1}. ${s.text[lang]}`, cls: flagged ? ' is-sink' : '', tag: flagged ? text.sink[lang] : undefined })
    })
  } else {
    searchProgram.forEach((s, i) => {
      const label = `${i + 1}. ${s.text[lang]}`
      if (i === SINK && fixed) {
        rows.push({ key: 'del', text: label, cls: ' is-del', tag: text.removed[lang] })
        rows.push({ key: 'add', text: `${i + 1}. ${fixedSink[lang]}`, cls: ' is-add', tag: text.added[lang] })
        return
      }
      if (!marking) rows.push({ key: `s${i}`, text: label, cls: s.role === 'sink' ? ' is-em' : '' })
      else
        rows.push({
          key: `s${i}`,
          text: label,
          cls: s.role ? ` is-${s.role}` : '',
          tag: s.role ? text[s.role][lang] : undefined,
        })
    })
  }

  const codePane = (
    <section className="pane" aria-label={text.program[lang]}>
      <header className="pane-head is-plain">
        <span>
          {text.program[lang]}
          {sep}
          {page}
        </span>
      </header>
      {isScan && <p className="pane-note">{text.sourceSink[lang]}</p>}
      <div className="pane-body log-rows is-plain">
        {rows.map((r) => (
          <div key={r.key} className={`log-row program-row${r.cls}`}>
            <span className="row-tag">{r.tag}</span>
            <span className="row-text">{r.text}</span>
          </div>
        ))}
      </div>
    </section>
  )

  const gateChip =
    gate === 'block'
      ? { tone: 'block', label: text.blocked[lang] }
      : gate === 'pass'
        ? { tone: 'pass', label: text.passed[lang] }
        : gate === 'warn'
          ? { tone: 'warn', label: text.blind[lang] }
          : null

  // What the visitor types, what the database understands, and what it answers.
  const injected = payload === 'attack' && !fixed
  const answer = fixed && payload === 'attack' ? [] : results[payload]
  const shopSection = (
    <>
      <header className="pane-head is-plain">
        <span>{text.shop[lang]}</span>
        {isFix && gateChip && (
          <span className={`chip chip-${gateChip.tone}`}>
            {text.sast[lang]} · {gateChip.label}
          </span>
        )}
      </header>
      <div className="pane-body shop-body">
        <dl className="fact-list">
          <dt>{text.typedLabel[lang]}</dt>
          <dd>{typed[payload][lang]}</dd>
          <dt>{text.understoodLabel[lang]}</dt>
          <dd className={injected ? 'is-block' : undefined}>{understood[fixed && payload === 'attack' ? 'safe' : payload][lang]}</dd>
        </dl>
        <div className="detail-label">{text.answer[lang]}</div>
        {answer.length === 0 ? (
          <p className="muted">{text.noRows[lang]}</p>
        ) : (
          <table className={`result-table is-plain${injected ? ' is-leak' : ''}`}>
            <tbody>
              {answer.map(([a, b], i) => (
                <tr key={i}>
                  <td>{typeof a === 'string' ? a : a[lang]}</td>
                  <td>{b[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {injected && <p className="pane-note is-warn">{text.leakedUsers[lang]}</p>}
        {isInject && !injected && <p className="pane-note">{text.testsGreen[lang]}</p>}
      </div>
    </>
  )

  // The analysis result for the scan and false alarm steps.
  const flagged = isNoise ? !(triage === 'fp' || triage === 'disable') : !fixed
  const flaggedStep = (isNoise ? NOISE_FLAGGED : SINK) + 1
  const scannerSection = (extra?: ReactNode) => (
    <>
      <header className="pane-head is-plain">
        <span>{text.scanner[lang]}</span>
        {gateChip && <span className={`chip chip-${gateChip.tone}`}>{gateChip.label}</span>}
      </header>
      {extra}
      <div className="pane-body shop-body">
        {flagged ? (
          <dl className="fact-list">
            <dt>{text.ruleLabel[lang]}</dt>
            <dd>{text.sqlRule[lang]}</dd>
            <dt>{text.whereLabel[lang]}</dt>
            <dd>
              {page}, {text.stepN[lang]} {flaggedStep}
            </dd>
            <dt>{text.resultLabel[lang]}</dt>
            <dd className="is-block">{text.blockedChange[lang]}</dd>
          </dl>
        ) : (
          <p className="verdict pass">{text.clean[lang]}</p>
        )}
      </div>
    </>
  )

  const noiseChoices = (
    <div className="pane-choices">
      <Ask active={triage !== 'fp'} done={triage === 'fp'}>
        {text.pickTriage[lang]}
      </Ask>
      <div className="choice-row">
        {TRIAGES.map((t) => (
          <button
            key={t}
            className={`btn${triage === t ? (t === 'fp' ? ' is-right' : ' is-wrong') : ''}`}
            onClick={() => pickTriage(t)}
            disabled={triage === 'fp' || triage === 'disable'}
          >
            {triageLabel[t][lang]}
          </button>
        ))}
      </div>
      {triage && (
        <p className={`verdict ${triage === 'fp' ? 'pass' : 'block'}`} aria-live="polite">
          {triageOutcome[triage][lang]}
        </p>
      )}
    </div>
  )

  const huntDone = hunt.done.length === findings.length
  const triagePane = (
    <section className="pane" aria-label={text.scanner[lang]}>
      <header className="pane-head is-plain">
        <span>{text.scanner[lang]}</span>
        <span className={`chip chip-${huntDone ? 'pass' : 'warn'}`}>
          {hunt.done.length} / {findings.length} {text.decided[lang]}
        </span>
      </header>
      {!huntDone && !hunt.last ? (
        <Ask className="pane-note">{text.triageHint[lang]}</Ask>
      ) : (
        <p className={`pane-note${hunt.last ? (hunt.last.ok ? ' is-pass' : ' is-warn') : ''}`} aria-live="polite">
          {huntDone ? text.solved[lang] : hunt.last?.text}
        </p>
      )}
      <div className="pane-body finding-list is-plain">
        {findings.map((f, k) => {
          const done = hunt.done.includes(k)
          return (
            <div key={f.rule.en} className={`finding${done ? ' is-done' : ''}`}>
              <div className="finding-rule">{f.rule[lang]}</div>
              <span className="finding-code">
                {page}, {text.stepN[lang]} {k + 1}
              </span>
              {done ? (
                <span className="chip chip-pass">{f.real ? text.fix[lang] : text.fp[lang]}</span>
              ) : (
                <div className="choice-row">
                  <button className="btn" onClick={() => decide(k, true)}>
                    {text.fix[lang]}
                  </button>
                  <button className="btn" onClick={() => decide(k, false)}>
                    {text.fp[lang]}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )

  const sidePane = isChallenge ? (
    triagePane
  ) : (
    <section className="pane" aria-label={isInject || isFix ? text.shop[lang] : text.scanner[lang]}>
      {isInject || isFix ? shopSection : scannerSection(isNoise ? noiseChoices : undefined)}
    </section>
  )

  const sideLabel = isInject || isFix ? text.shop[lang] : text.scanner[lang]
  const stateOf = (k: StationKey): StationState => {
    if (k === 'sast' && gate === 'block') return 'blocked'
    if (k === 'commit') return 'reached'
    if (k === 'prod') return arrived ? 'current' : 'idle'
    // Each station lights up as the train passes it, not when the run ends.
    return reached >= stationKeys.indexOf(k) ? 'reached' : 'idle'
  }

  // The one setting of the step: the search typed in the shop, or how the question is written.
  const barTabs = isInject ? (
    <div className="token-row" role="group" aria-label={text.search[lang]}>
      <Cue active={payload === 'normal'} />
      {PAYLOADS.map((p) => (
        <button key={p} type="button" className="btn token" aria-pressed={payload === p} onClick={() => setPayload(p)}>
          {text[p][lang]}
        </button>
      ))}
    </div>
  ) : isFix ? (
    <div className="token-row" role="group" aria-label={text.lineMode[lang]}>
      <Cue active={!fixed} />
      <button type="button" className="btn token" aria-pressed={!fixed} onClick={() => toggleFix(false)}>
        {text.byHand[lang]}
      </button>
      <button type="button" className="btn token" aria-pressed={fixed} onClick={() => toggleFix(true)}>
        {text.parameterized[lang]}
      </button>
    </div>
  ) : null

  return (
    <div className="pipeline-stage break-stage sast-stage is-plain">
      <svg
        className="history-track is-gated"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={stationKeys.map((k) => text[k][lang]).join(', ')}
      >
        <Track d={`M ${g.x0} ${g.y} H ${g.xs.prod}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        {!isInject && <Gate x={g.gateX} y={g.y} tone={gate} half={g.gate} height={g.gateH} />}
        {stationKeys.map((k) => (
          <Station key={k} x={g.xs[k]} y={g.y} name={text[k][lang]} fontSize={g.font} color={COLOR} state={stateOf(k)} />
        ))}
        <Train
          bindRef={motion.bindTrain}
          label="v1.5.0"
          color={COLOR}
          tone={gate === 'block' ? 'block' : gate === 'pass' ? 'pass' : 'line'}
          scale={g.scale}
        />
      </svg>

      {barTabs && !compact && <div className="fix-bar">{barTabs}</div>}

      {compact ? (
        <div className="break-panes is-single">
          <div className="pane-switch-row">
            <Tabs
              label={text.views[lang]}
              value={view}
              options={[
                { value: 'code' as View, label: text.program[lang] },
                { value: 'side' as View, label: sideLabel },
              ]}
              onChange={setView}
            />
            {barTabs}
          </div>
          {view === 'code' ? codePane : sidePane}
        </div>
      ) : (
        <div className="break-panes">
          {codePane}
          {sidePane}
        </div>
      )}
    </div>
  )
}
