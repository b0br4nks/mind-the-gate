import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { Tabs } from '../../components/ui/Tabs'
import type { LogLine } from '../../data/stacks'
import { useCompact } from '../../lib/media'
import { useStack } from '../../lib/prefs'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  challengeCode,
  findings,
  noiseCode,
  PAYLOADS,
  payloadValue,
  placeholder,
  queryOf,
  results,
  searchCode,
  semgrepOutput,
  SQLI,
  STEP,
  text,
  triageLabel,
  triageOutcome,
  TRIAGES,
  type Payload,
  type Triage,
} from './content'

const COLOR = 'var(--line-2)'

type StationKey = 'commit' | 'sast' | 'tests' | 'prod'
const WIDE = { w: 880, h: 114, y: 60, x0: 40, xs: { commit: 120, sast: 330, tests: 570, prod: 790 }, gateX: 440, font: 15, scale: 0.7, gate: 16, gateH: 54 }
const NARROW = { w: 560, h: 104, y: 56, x0: 22, xs: { commit: 66, sast: 200, tests: 370, prod: 510 }, gateX: 282, font: 15, scale: 0.55, gate: 12, gateH: 46 }

type View = 'code' | 'side'
type Row = { n: number | null; text: string; cls: string }

interface Hunt {
  done: number[]
  last: { ok: boolean; text: string } | null
}
const freshHunt: Hunt = { done: [], last: null }

export function SastStage({ lang, stepIndex, replayToken, paused, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const stack = useStack()
  const motion = useTrackMotion()

  const isInject = stepIndex === STEP.inject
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

  const scene = `${stepIndex}/${replayToken}/${compact}/${stack}`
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

  /** Sends the train from the commit: to production if the scan passes, otherwise to the gate. */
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

  // Code shown on the left, with the rows the scanner cares about marked.
  const search = searchCode[stack]
  const noise = noiseCode[stack]
  const orders = challengeCode[stack]
  const marking = stepIndex >= STEP.scan
  let file = search.file
  let rows: Row[]
  if (isChallenge) {
    file = orders.file
    rows = orders.lines.map((t, i) => {
      const k = orders.at.indexOf(i)
      const cls = k < 0 ? '' : hunt.done.includes(k) ? ' is-ok' : ' is-sink'
      return { n: i + 1, text: t, cls }
    })
  } else if (isNoise) {
    rows = []
    noise.lines.forEach((t, i) => {
      if (i === noise.flagged && triage === 'fp') rows.push({ n: null, text: noise.suppress, cls: ' row-add' })
      rows.push({ n: i + 1, text: t, cls: i === noise.flagged && !triage ? ' is-sink' : '' })
    })
  } else {
    rows = []
    search.lines.forEach((t, i) => {
      if (i === search.sink && fixed) {
        rows.push({ n: i + 1, text: t, cls: ' row-del' })
        rows.push({ n: null, text: search.fixedSink, cls: ' row-add' })
        return
      }
      const cls = !marking ? (i === search.sink ? ' is-marked' : '') : i === search.source ? ' is-source' : i === search.sink ? ' is-sink' : ''
      rows.push({ n: i + 1, text: t, cls })
    })
  }

  const codePane = (
    <section className="pane" aria-label={text.code[lang]}>
      <header className="pane-head">
        <Icon name="steps" size={16} />
        <span>{file}</span>
        {stepIndex === STEP.scan && (
          <span className="sast-legend">
            <span className="is-source">{text.source[lang]}</span>
            <span className="is-sink">{text.sink[lang]}</span>
          </span>
        )}
      </header>
      <div className="pane-body">
        <div className="snippet">
          <pre className="snippet-code is-wrap">
            {rows.map((r, i) => (
              <span key={i} className={`snippet-row${r.cls}`}>
                <span className="snippet-n" aria-hidden="true">
                  {r.cls === ' row-add' ? '+' : r.cls === ' row-del' ? '-' : r.n}
                </span>
                {r.text.replace(/\t/g, '    ') || ' '}
                {'\n'}
              </span>
            ))}
          </pre>
        </div>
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

  // What the database receives and answers, for the shop pane.
  const injected = payload === 'attack' && !fixed
  const sqlBox = fixed ? (
    <>
      <pre className="sql-box">{`SELECT name, price FROM products WHERE name LIKE ${placeholder[stack]}`}</pre>
      <p className="sql-param">
        {text.params[lang]} : <code>{`'%${payloadValue[payload]}%'`}</code>
      </p>
    </>
  ) : (
    <pre className="sql-box">
      {injected ? (
        <>
          {"SELECT name, price FROM products WHERE name LIKE '%"}
          <span className="is-injected">{payloadValue.attack}</span>
          {"%'"}
        </>
      ) : (
        queryOf(payload)
      )}
    </pre>
  )
  const answer = fixed && payload === 'attack' ? [] : results[payload]

  const shopSection = (
    <>
      <header className="pane-head">
        <Icon name="search" size={16} />
        <span>{text.shop[lang]}</span>
        {isFix && gateChip && <span className={`chip chip-${gateChip.tone}`}>semgrep · {gateChip.label}</span>}
      </header>
      <div className="pane-body shop-body">
        <div className="search-box" aria-label={text.search[lang]}>
          <Icon name="search" size={14} />
          <code>{payloadValue[payload]}</code>
        </div>
        <div className="detail-label">{text.sentQuery[lang]}</div>
        {sqlBox}
        <div className="detail-label">{text.answer[lang]}</div>
        {answer.length === 0 ? (
          <p className="muted">{text.noRows[lang]}</p>
        ) : (
          <table className={`result-table${injected ? ' is-leak' : ''}`}>
            <tbody>
              {answer.map(([a, b]) => (
                <tr key={a}>
                  <td>{a}</td>
                  <td>{b}</td>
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

  // The scanner output for the current step.
  const scanItems = (): Parameters<typeof semgrepOutput>[1] => {
    if (isChallenge)
      return findings
        .map((f, k) => ({ ...f, line: orders.at[k] + 1, code: orders.lines[orders.at[k]], k }))
        .filter((f) => !hunt.done.includes(f.k))
    if (isNoise)
      return triage === 'fp' || triage === 'disable'
        ? []
        : [{ ...SQLI, line: noise.flagged + 1, code: noise.lines[noise.flagged] }]
    return fixed ? [] : [{ ...SQLI, line: search.sink + 1, code: search.lines[search.sink] }]
  }
  const output: LogLine[] = semgrepOutput(isChallenge ? orders.file : search.file, scanItems())
  const scannerSection = (extra?: ReactNode) => (
    <>
      <header className="pane-head">
        <Icon name="terminal" size={16} />
        <span>{text.scanner[lang]} · semgrep</span>
        {gateChip && <span className={`chip chip-${gateChip.tone}`}>{gateChip.label}</span>}
      </header>
      {stepIndex === STEP.scan && <p className="pane-note">{text.sourceSink[lang]}</p>}
      {extra}
      <div className="pane-body log-rows" role="log">
        {output.map((l, i) => (
          <div key={i} className={`log-row log-${l.tone ?? 'muted'}`}>
            {l.text}
          </div>
        ))}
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
      <header className="pane-head">
        <Icon name="terminal" size={16} />
        <span>{text.scanner[lang]} · semgrep</span>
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
      <div className="pane-body finding-list">
        {findings.map((f, k) => {
          const done = hunt.done.includes(k)
          return (
            <div key={f.rule} className={`finding${done ? ' is-done' : ''}`}>
              <div className="finding-rule">
                ❯❯❱ {f.rule} <span className="muted">· {orders.file}:{orders.at[k] + 1}</span>
              </div>
              <code className="finding-code">{orders.lines[orders.at[k]].trim()}</code>
              {done ? (
                <span className={`chip chip-pass`}>{f.real ? text.fix[lang] : text.fp[lang]}</span>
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
    <section className="pane" aria-label={isInject ? text.shop[lang] : text.scanner[lang]}>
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

  // The one setting of the step: the search typed in the shop, or how the query is written.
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
    <div className="pipeline-stage break-stage sast-stage">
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
          label="f3a91c0"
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
                { value: 'code' as View, label: text.code[lang] },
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
