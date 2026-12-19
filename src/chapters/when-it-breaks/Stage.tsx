import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import { Tabs } from '../../components/ui/Tabs'
import { useNarrowStage } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import { stations } from '../what-is-a-pipeline/content'
import type { StageProps } from '../types'
import {
  afterTests,
  failingReport,
  FIXES,
  fixHint,
  fixLabel,
  fixOutcome,
  greenTests,
  REACTIONS,
  reactionLabel,
  redRuns,
  roleFeedback,
  skippedTests,
  STEP,
  text,
  type Fix,
  type Reaction,
  type ReportLine,
} from './content'

const COLOR = 'var(--line-1)'
const TESTS = 2
const LAST = stations.length - 1

/** Where the train docks at the terminus: its nose just touches the PROD platform. */
const dockX = (g: typeof WIDE) => g.prod - 8 - 38 * g.scale

const WIDE = { w: 880, h: 132, y: 78, x0: 40, xs: [165, 290, 415, 540, 665], prod: 780, font: 16, stagger: 0, scale: 0.8, gate: 20 }
const NARROW = { w: 600, h: 144, y: 70, x0: 30, xs: [112, 196, 280, 364, 448], prod: 512, font: 16, stagger: 20, scale: 0.6, gate: 12 }

type Run = 'idle' | 'running' | 'failed' | 'passed' | 'wrong'
type View = 'log' | 'code'

interface Challenge {
  s: number
  picked: Reaction | null
  done: boolean
}
const freshChallenge: Challenge = { s: 0, picked: null, done: false }

export function WhenItBreaksStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g = compact ? NARROW : WIDE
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

  const scene = `${stepIndex}/${replayToken}/${compact}`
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

  // The report of the current run: the failing one, or the re-run with the applied fix.
  const entries: ReportLine[] =
    applied === 'code' || applied === 'skip'
      ? [
          ...failingReport.filter((e) => e.station !== 'test'),
          ...(applied === 'code' ? greenTests : skippedTests),
          ...afterTests,
        ]
      : failingReport
  const stationIndex = (e: ReportLine) => stations.findIndex((s) => s.key === e.station)
  const visible = run === 'running' || run === 'idle' ? entries.filter((e) => stationIndex(e) <= reached) : entries

  const isFind = stepIndex === STEP.find
  const emphasis = stepIndex === STEP.read ? ['name', 'cause', 'location', 'summary', 'exit'] : stepIndex === STEP.code ? ['name', 'cause'] : []

  // Keep the interesting part of the report in view.
  useEffect(() => {
    const box = logBox.current
    if (!box) return
    const target = emphasis.length > 0 ? box.querySelector<HTMLElement>('.log-row.is-em') : null
    if (target) box.scrollTop = Math.max(target.offsetTop - 40, 0)
    else box.scrollTop = box.scrollHeight
  }, [visible.length, stepIndex, emphasis.length, view])

  const clickLine = (i: number) => {
    if (!isFind || (picked !== null && failingReport[picked].role === 'cause')) return
    setPicked(i)
  }
  const pickedEntry = picked !== null ? failingReport[picked] : null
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
  const version = isChallenge ? red.version : 'v1.4.2'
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
  // The gap between rule and program is pointed out once the learner is looking for it.
  const showGap =
    stepIndex === STEP.code || (isFind && pickedRole === 'cause') || (stepIndex === STEP.fix && shownFix !== 'code')

  const rerunButton = (
    <button className={`btn primary${fix && run === 'failed' ? ' is-cta' : ''}`} onClick={rerun} disabled={!fix || run === 'running'}>
      <Icon name="replay" size={16} />
      {text.rerun[lang]}
    </button>
  )

  const logPane = (
    <section className="pane" aria-label={text.report[lang]}>
      <header className="pane-head is-plain">
        <span>{text.report[lang]}</span>
        {status && <span className={`chip chip-${status.tone}`}>{status.label}</span>}
      </header>
      {isFind && !pickedRole && <Ask className="pane-note">{text.findPrompt[lang]}</Ask>}
      {isFind && pickedRole && (
        <p className={`pane-note${pickedRole === 'cause' ? ' is-pass' : ' is-warn'}`} aria-live="polite">
          {roleFeedback[pickedRole][lang]}
        </p>
      )}
      <div className="pane-body log-rows is-plain" ref={logBox} role="log">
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
              {e.text[lang]}
            </button>
          ) : (
            <div key={i} className={cls}>
              {e.text[lang]}
            </div>
          )
        })}
      </div>
    </section>
  )

  const skipped = shownFix === 'skip'
  const fixed = shownFix === 'code'
  const rulePane = (
    <div className="card-panes is-stacked">
      <InfoCard
        title={text.testTitle[lang]}
        chip={skipped ? <span className="chip chip-warn">{text.testOff[lang]}</span> : undefined}
        className={skipped ? 'is-off' : undefined}
      >
        <p>{text.testRule[lang]}</p>
      </InfoCard>
      <InfoCard
        title={text.programTitle[lang]}
        chip={fixed ? <span className="chip chip-pass">{text.fixed[lang]}</span> : undefined}
        className={showGap ? 'is-flagged' : undefined}
      >
        <p>{fixed ? text.programFixed[lang] : text.programBug[lang]}</p>
        {showGap && <p className="info-note is-block">{text.gap[lang]}</p>}
      </InfoCard>
    </div>
  )

  return (
    <div className="pipeline-stage break-stage is-plain">
      <svg
        className="break-track"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={status?.label ?? text.report[lang]}
      >
        <Track d={`M ${g.x0} ${g.y} H ${dockX(g)}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        {/* Platform stretch under the docked train, filled once the version is live. */}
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
            labelOffset={i % 2 === 1 ? g.stagger : 0}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(i)}
            pressed={inspected === st.key}
            onSelect={() => onInspect(st.key)}
          />
        ))}
        <Train
          bindRef={motion.bindTrain}
          label={version}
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
            </div>
          ) : (
            <div className="challenge-body">
              <span className="console-title">
                {text.redRun[lang]} {ch.s + 1} / {redRuns.length} · {red.version}
              </span>
              <p className="challenge-prompt">{red.context[lang]}</p>
              <div className="mini-log log-rows is-plain" role="log" aria-label={text.report[lang]}>
                {red.report.map((l, i) => (
                  <div key={i} className={`log-row log-${l.tone ?? 'muted'}`}>
                    {l.text[lang]}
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
                {applied && run !== 'running' ? fixOutcome[applied][lang] : fix ? fixHint[fix][lang] : text.chooseFix[lang]}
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
                    { value: 'log' as View, label: text.report[lang] },
                    { value: 'code' as View, label: text.ruleSide[lang] },
                  ]}
                  onChange={setView}
                />
                {stepIndex === STEP.fix && rerunButton}
              </div>
              {view === 'log' ? logPane : rulePane}
            </div>
          ) : (
            <div className="break-panes">
              {logPane}
              {rulePane}
            </div>
          )}
        </>
      )}
    </div>
  )
}
