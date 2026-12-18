import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { Tabs } from '../../components/ui/Tabs'
import { useCompact } from '../../lib/media'
import { useStack } from '../../lib/prefs'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import { stations } from '../what-is-a-pipeline/content'
import type { StageProps } from '../types'
import {
  FIXES,
  fixHint,
  fixLabel,
  fixOutcome,
  REACTIONS,
  reactionLabel,
  redRuns,
  roleFeedback,
  STEP,
  text,
  type Fix,
  type Reaction,
} from './content'
import { afterTests, breakStacks, type LogEntry, type Snippet } from './stacks'

const COLOR = 'var(--line-1)'
const TESTS = 2
const LAST = stations.length - 1

/** Where the train docks at the terminus: its nose just touches the PROD platform. */
const dockX = (g: typeof WIDE) => g.prod - 8 - 38 * g.scale

const WIDE = { w: 880, h: 132, y: 78, x0: 40, xs: [165, 290, 415, 540, 665], prod: 780, font: 16, scale: 0.8, gate: 20 }
const NARROW = { w: 600, h: 124, y: 70, x0: 30, xs: [112, 196, 280, 364, 448], prod: 512, font: 16, scale: 0.6, gate: 12 }

type Run = 'idle' | 'running' | 'failed' | 'passed' | 'wrong'
type View = 'log' | 'code'

interface Challenge {
  s: number
  picked: Reaction | null
  done: boolean
}
const freshChallenge: Challenge = { s: 0, picked: null, done: false }

interface CodeRow {
  n: number | null
  text: string
  kind: 'plain' | 'mark' | 'del' | 'add'
}

/** A snippet as rows, with a fix applied as a small diff. */
function rows(snippet: Snippet, change: { at: number; line: string; insert: boolean } | null): CodeRow[] {
  const out: CodeRow[] = []
  snippet.lines.forEach((line, i) => {
    const n = snippet.start + i
    if (change && i === change.at) {
      if (change.insert) out.push({ n: null, text: change.line, kind: 'add' })
      else {
        out.push({ n, text: line, kind: 'del' })
        out.push({ n: null, text: change.line, kind: 'add' })
        return
      }
    }
    out.push({ n, text: line, kind: i === snippet.mark ? 'mark' : 'plain' })
  })
  return out
}

function CodeBlock({ snippet, rows: list, marked }: { snippet: Snippet; rows: CodeRow[]; marked: boolean }) {
  return (
    <div className="snippet">
      <div className="snippet-file">{snippet.file}</div>
      <pre className="snippet-code">
        {list.map((r, i) => (
          <span key={i} className={`snippet-row row-${r.kind}${marked && r.kind === 'mark' ? ' is-marked' : ''}`}>
            <span className="snippet-n" aria-hidden="true">
              {r.kind === 'add' ? '+' : r.kind === 'del' ? '-' : r.n}
            </span>
            {r.text.replace(/\t/g, '    ') || ' '}
            {'\n'}
          </span>
        ))}
      </pre>
    </div>
  )
}

export function WhenItBreaksStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const stack = useStack()
  const data = breakStacks[stack]
  const motion = useTrackMotion()
  const dists = g.xs.map((x) => x - g.x0)
  const reached = useReached(motion, dists)

  const initialRun: Run = stepIndex === STEP.red ? 'idle' : 'failed'
  const [run, setRun] = useState<Run>(initialRun)
  const [fix, setFix] = useState<Fix | null>(null)
  const [applied, setApplied] = useState<Fix | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [view, setView] = useState<View>(stepIndex === STEP.code || stepIndex === STEP.fix ? 'code' : 'log')

  const isChallenge = stepIndex === STEP.challenge
  const [ch, setCh] = useState<Challenge>(freshChallenge)
  const red = redRuns[ch.s]
  const solvedRun = isChallenge && ch.picked === red.answer
  // Station where the train is stopped: the tests, or the build in some challenge runs.
  const failAt = isChallenge ? stations.findIndex((s) => s.key === red.at) : TESTS

  const runId = useRef(0)
  const logBox = useRef<HTMLDivElement>(null)

  const scene = `${stepIndex}/${replayToken}/${compact}/${stack}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setRun(initialRun)
    setFix(null)
    setApplied(null)
    setPicked(null)
    setView(stepIndex === STEP.code || stepIndex === STEP.fix ? 'code' : 'log')
    setCh(freshChallenge)
  }

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    if (stepIndex === STEP.red) {
      motion.set(0)
      motion.goTo(dists[TESTS]).then((ok) => ok && id === runId.current && setRun('failed'))
    } else motion.set(dists[isChallenge ? failAt : TESTS])
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  const rerun = async () => {
    if (!fix) return
    const id = ++runId.current
    setApplied(fix)
    setRun('running')
    motion.set(0)
    if (!(await motion.goTo(dists[TESTS])) || id !== runId.current) return
    if (fix === 'rerun') {
      setRun('failed')
      return
    }
    if (!(await motion.wait(400)) || id !== runId.current) return
    if (!(await motion.goTo(dockX(g) - g.x0)) || id !== runId.current) return
    setRun(fix === 'code' ? 'passed' : 'wrong')
  }

  /** Challenge: the right reaction sends the train to production; a plain re-run of a real bug fails again. */
  const react = async (r: Reaction) => {
    if (solvedRun || ch.done || run === 'running') return
    setCh({ ...ch, picked: r })
    if (r !== red.answer && r !== 'rerun') return
    const id = ++runId.current
    setRun('running')
    motion.set(0)
    if (r !== red.answer) {
      if ((await motion.goTo(dists[failAt])) && id === runId.current) setRun('failed')
      return
    }
    if (!(await motion.goTo(dockX(g) - g.x0)) || id !== runId.current) return
    setRun('passed')
  }

  const nextRun = () => {
    ++runId.current
    setRun('failed')
    if (ch.s + 1 >= redRuns.length) {
      setCh({ ...ch, done: true })
      onComplete()
      return
    }
    const next = redRuns[ch.s + 1]
    motion.set(dists[stations.findIndex((s) => s.key === next.at)])
    setCh({ s: ch.s + 1, picked: null, done: false })
  }

  // The log of the current run: the failing one, or the re-run with the applied fix.
  const entries: LogEntry[] =
    applied === 'code' || applied === 'skip'
      ? [
          ...data.failing.filter((e) => e.station !== 'test'),
          ...(applied === 'code' ? data.testGreen : data.testSkipped),
          ...afterTests(stack),
        ]
      : data.failing
  const stationIndex = (e: LogEntry) => stations.findIndex((s) => s.key === e.station)
  const visible = run === 'running' || run === 'idle' ? entries.filter((e) => stationIndex(e) <= reached) : entries

  const isFind = stepIndex === STEP.find
  const emphasis = stepIndex === STEP.read ? ['name', 'cause', 'location', 'summary', 'exit'] : stepIndex === STEP.code ? ['cause', 'location'] : []

  // Keep the interesting part of the log in view.
  useEffect(() => {
    const box = logBox.current
    if (!box) return
    const target =
      emphasis.length > 0 ? box.querySelector<HTMLElement>('.log-row.is-em') : null
    if (target) box.scrollTop = Math.max(target.offsetTop - 40, 0)
    else box.scrollTop = box.scrollHeight
  }, [visible.length, stepIndex, emphasis.length, view])

  const clickLine = (i: number) => {
    if (!isFind || (picked !== null && data.failing[picked].role === 'cause')) return
    setPicked(i)
  }
  const pickedEntry = picked !== null ? data.failing[picked] : null
  const pickedRole = pickedEntry ? (pickedEntry.role ?? 'noise') : null

  const failedNow = run === 'failed'
  const stateOf = (i: number): StationState => {
    if (failedNow && i === failAt) return 'blocked'
    if (i > reached) return 'idle'
    if ((run === 'passed' || run === 'wrong') && i === LAST) return 'current'
    return 'reached'
  }
  const gateTone: GateTone = failedNow && failAt === TESTS ? 'block' : run === 'wrong' ? 'warn' : run === 'passed' ? 'pass' : 'idle'
  const live = run === 'passed' || run === 'wrong'
  const commit = isChallenge ? red.commit : applied === 'code' ? 'b7e4f21' : applied === 'skip' ? 'c9d0e12' : 'a1b2c3d'
  const status =
    run === 'running'
      ? { tone: 'warn', label: text.running[lang] }
      : run === 'failed'
        ? { tone: 'block', label: text.failed[lang] }
        : run === 'passed'
          ? { tone: 'pass', label: text.passed[lang] }
          : run === 'wrong'
            ? { tone: 'warn', label: text.greenButWrong[lang] }
            : null

  const shownFix = stepIndex === STEP.fix ? (run === 'running' ? applied : fix) : null
  const showCodeMarks =
    stepIndex === STEP.code || (isFind && pickedRole === 'cause') || (stepIndex === STEP.fix && !shownFix)
  const sourceRows = rows(data.source, shownFix === 'code' ? { at: data.source.mark, line: data.fixLine, insert: false } : null)
  const testRows = rows(data.test, shownFix === 'skip' ? data.skip : null)

  const rerunButton = (
    <button className={`btn primary${fix && run === 'failed' ? ' is-cta' : ''}`} onClick={rerun} disabled={!fix || run === 'running'}>
      <Icon name="replay" size={16} />
      {text.rerun[lang]}
    </button>
  )

  const logPane = (
    <section className="pane" aria-label={text.log[lang]}>
      <header className="pane-head">
        <Icon name="terminal" size={16} />
        <span>
          {text.log[lang]} · {commit}
        </span>
        {status && <span className={`chip chip-${status.tone}`}>{status.label}</span>}
      </header>
      {isFind && !pickedRole && <Ask className="pane-note">{text.findPrompt[lang]}</Ask>}
      {isFind && pickedRole && (
        <p className={`pane-note${pickedRole === 'cause' ? ' is-pass' : ' is-warn'}`} aria-live="polite">
          {roleFeedback[pickedRole][lang]}
        </p>
      )}
      <div className="pane-body log-rows" ref={logBox} role="log">
        {visible.map((e, i) => {
          const em = e.role && emphasis.includes(e.role)
          const cls = [
            'log-row',
            `log-${e.tone ?? 'muted'}`,
            em ? 'is-em' : emphasis.length ? 'is-dim' : '',
            isFind ? 'is-pickable' : '',
            isFind && pickedRole !== 'cause' && picked !== i ? 'is-target' : '',
            isFind && picked === i ? (pickedRole === 'cause' ? 'is-right' : 'is-wrong') : '',
          ]
            .filter(Boolean)
            .join(' ')
          return isFind ? (
            <button key={i} className={cls} onClick={() => clickLine(i)}>
              {e.text}
            </button>
          ) : (
            <div key={i} className={cls}>
              {e.text}
            </div>
          )
        })}
      </div>
    </section>
  )

  const codePane = (
    <section className="pane" aria-label={text.code[lang]}>
      <header className="pane-head">
        <Icon name="steps" size={16} />
        <span>{text.code[lang]}</span>
      </header>
      <div className="pane-body">
        <CodeBlock snippet={data.test} rows={testRows} marked={showCodeMarks} />
        <CodeBlock snippet={data.source} rows={sourceRows} marked={showCodeMarks} />
      </div>
    </section>
  )

  return (
    <div className="pipeline-stage break-stage">
      <svg
        className="break-track"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={status?.label ?? text.log[lang]}
      >
        <Track d={`M ${g.x0} ${g.y} H ${dockX(g)}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        {/* Platform stretch under the docked train, filled once the commit is live. */}
        <path d={`M ${dockX(g)} ${g.y} H ${g.prod}`} stroke={live ? COLOR : 'var(--track)'} strokeWidth="10" aria-hidden="true" />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        <g className={`terminus${live ? ' is-live' : ''}`} aria-hidden="true">
          <rect x={g.prod - 6} y={g.y - 20} width="76" height="40" rx="20" className="terminus-pill" />
          <text x={g.prod + 32} y={g.y + 6} textAnchor="middle" className="terminus-label">
            PROD
          </text>
        </g>
        <Gate x={(g.xs[2] + g.xs[3]) / 2} y={g.y} tone={gateTone} half={g.gate} />
        {stations.map((st, i) => (
          <Station
            key={st.key}
            x={g.xs[i]}
            y={g.y}
            name={st.name[lang]}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(i)}
            pressed={inspected === st.key}
            onSelect={() => onInspect(st.key)}
          />
        ))}
        <Train
          bindRef={motion.bindTrain}
          label={commit}
          color={COLOR}
          tone={failedNow ? 'block' : run === 'passed' ? 'pass' : 'line'}
          scale={g.scale}
        />
      </svg>

      {isChallenge ? (
        <div className="console challenge">
          {ch.done ? (
            <div className="challenge-body">
              <p className="verdict pass">
                <Icon name="check" /> {text.solved[lang]}
              </p>
              <button
                className="btn"
                onClick={() => {
                  motion.set(dists[stations.findIndex((s) => s.key === redRuns[0].at)])
                  setRun('failed')
                  setCh(freshChallenge)
                }}
              >
                {text.restart[lang]}
              </button>
            </div>
          ) : (
            <div className="challenge-body">
              <span className="console-title">
                {text.redRun[lang]} {ch.s + 1} / {redRuns.length} · {red.commit}
              </span>
              <p className="challenge-prompt">{red.context[lang]}</p>
              <div className="mini-log log-rows" role="log" aria-label={text.log[lang]}>
                {red.log[stack].map((l, i) => (
                  <div key={i} className={`log-row log-${l.tone ?? 'muted'}`}>
                    {l.text}
                  </div>
                ))}
              </div>
              <div className="choice-row">
                {REACTIONS.map((r) => (
                  <button
                    key={r}
                    className={`btn${ch.picked === r ? (r === red.answer ? ' is-right' : ' is-wrong') : ''}`}
                    onClick={() => react(r)}
                    disabled={solvedRun || run === 'running'}
                  >
                    {reactionLabel[r][lang]}
                  </button>
                ))}
              </div>
              {ch.picked && run !== 'running' && (
                <p className={`verdict ${solvedRun ? 'pass' : 'block'}`} aria-live="polite">
                  {solvedRun ? red.right[lang] : red.wrong[ch.picked]?.[lang]}
                </p>
              )}
              {solvedRun && run === 'passed' && (
                <button className="btn primary is-cta" onClick={nextRun}>
                  {ch.s + 1 < redRuns.length ? text.nextRun[lang] : text.finish[lang]}
                  <Icon name="right" size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {stepIndex === STEP.fix && (
            <div className="fix-bar">
              <div className="token-row" role="group" aria-label={text.chooseFix[lang]}>
                <Cue active={!fix} />
                {FIXES.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className="btn token"
                    aria-pressed={fix === f}
                    onClick={() => run !== 'running' && setFix(f)}
                  >
                    {fixLabel[f][lang]}
                  </button>
                ))}
              </div>
              {!compact && rerunButton}
              <p
                className={`fix-outcome is-${applied && run !== 'running' ? run : 'hint'}${fix ? '' : ' is-empty'}`}
                aria-live="polite"
              >
                {applied && run !== 'running'
                  ? fixOutcome[applied][lang]
                  : fix
                    ? fixHint[fix][lang]
                    : text.chooseFix[lang]}
              </p>
            </div>
          )}
          {compact ? (
            <div className="break-panes is-single">
              <div className="pane-switch-row">
                <Tabs
                  label={text.views[lang]}
                  value={view}
                  options={[
                    { value: 'log' as View, label: text.log[lang] },
                    { value: 'code' as View, label: text.code[lang] },
                  ]}
                  onChange={setView}
                />
                {stepIndex === STEP.fix && rerunButton}
              </div>
              {view === 'log' ? logPane : codePane}
            </div>
          ) : (
            <div className="break-panes">
              {logPane}
              {codePane}
            </div>
          )}
        </>
      )}
    </div>
  )
}
