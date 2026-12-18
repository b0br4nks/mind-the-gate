import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Gate } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { Tabs } from '../../components/ui/Tabs'
import { useCompact } from '../../lib/media'
import { useStack } from '../../lib/prefs'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  challengeLog,
  ECHOES,
  echoes,
  gitleaksOutput,
  historyOf,
  PASSWORD,
  sourceOf,
  STEP,
  text,
  TOTAL_LEAKS,
  type Commit,
  type Echo,
} from './content'

const COLOR = 'var(--line-2)'

/** The history line: one station per commit, plus a blocked slot behind a gate on the fix step. */
const WIDE = { w: 880, h: 138, y: 60, x0: 40, xs: [130, 300, 470, 640], newX: 810, gateX: 728, font: 15, roles: true, scale: 0.7, gate: 16, gateH: 54 }
const NARROW = { w: 560, h: 112, y: 56, x0: 22, xs: [72, 180, 288, 396], newX: 516, gateX: 458, font: 15, roles: false, scale: 0.55, gate: 12, gateH: 46 }

type View = 'code' | 'log'

/** How many commits exist at each step, before any action. */
const commitsAtStep: Record<number, number> = {
  [STEP.commit]: 2,
  [STEP.remove]: 2,
  [STEP.logs]: 3,
  [STEP.fix]: 4,
  [STEP.challenge]: 4,
}

interface Hunt {
  found: string[]
  last: { ok: boolean; text: string } | null
}

const freshHunt: Hunt = { found: [], last: null }

export function SecretsStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const stack = useStack()
  const motion = useTrackMotion()
  const history = historyOf(stack)

  const initialCount = commitsAtStep[stepIndex] ?? 2
  const initialView: View = stepIndex <= STEP.remove ? 'code' : 'log'
  const [count, setCount] = useState(initialCount)
  const [shown, setShown] = useState<string>(history[initialCount - 1].id)
  const [echo, setEcho] = useState<Echo>('plain')
  const [view, setView] = useState<View>(initialView)
  const [blocked, setBlocked] = useState(false)
  const [hunt, setHunt] = useState<Hunt>(freshHunt)
  const runId = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setCount(initialCount)
    setShown(history[initialCount - 1].id)
    setEcho('plain')
    setView(initialView)
    setBlocked(false)
    setHunt(freshHunt)
  }

  const commits = history.slice(0, count)
  const dist = (i: number) => g.xs[i] - g.x0
  const isFix = stepIndex === STEP.fix
  const isHunt = stepIndex === STEP.challenge
  const lineEnd = isFix ? g.newX : g.xs[Math.max(count, initialCount) - 1]

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    const head = (commitsAtStep[stepIndex] ?? 2) - 1
    if (stepIndex !== STEP.fix) {
      motion.set(dist(head))
      return
    }
    // Fix step: a new commit tries to leave HEAD with the password again and is stopped at the gate.
    motion.set(dist(head))
    ;(async () => {
      if (!(await motion.wait(600)) || id !== runId.current) return
      if (!(await motion.goTo(g.gateX - g.gate - 30 - g.x0, { duration: 900 })) || id !== runId.current) return
      setBlocked(true)
    })()
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  const removePassword = async () => {
    const id = ++runId.current
    setCount(3)
    setShown(history[2].id)
    onInspect(history[2].id)
    await motion.goTo(dist(2))
    if (id !== runId.current) return
  }

  const clickCommit = (c: Commit) => {
    onInspect(c.id)
    setShown(c.id)
    if (compact) setView('code')
    if (!isHunt || hunt.found.includes(c.id)) return
    if (c.leaks) found(c.id, text.rightCommit[lang])
    else setHunt({ ...hunt, last: { ok: false, text: text.wrongCommit[lang] } })
  }

  const clickLog = (i: number) => {
    const key = `log-${i}`
    if (hunt.found.includes(key)) return
    const entry = challengeLog[i]
    if (entry.leaks) found(key, text.rightLog[lang])
    else
      setHunt({
        ...hunt,
        last: { ok: false, text: (entry.text.includes('***') ? text.wrongLog : text.wrongLogPlain)[lang] },
      })
  }

  function found(key: string, why: string) {
    const list = [...hunt.found, key]
    setHunt({ found: list, last: { ok: true, text: why } })
    if (list.length === TOTAL_LEAKS) onComplete()
  }

  const shownCommit = commits.find((c) => c.id === shown) ?? commits[commits.length - 1]
  const huntDone = hunt.found.length === TOTAL_LEAKS

  const stateOf = (c: Commit, i: number): StationState => {
    if (isHunt) return hunt.found.includes(c.id) ? 'blocked' : 'reached'
    if (c.id === shownCommit.id) return c.leaks && stepIndex !== STEP.commit ? 'blocked' : 'current'
    return i < count ? 'reached' : 'idle'
  }

  /** Left pane: the diff of the commit being looked at, or the source file about to be committed. */
  const diffPane = (
    <section className="pane" aria-label={text.code[lang]}>
      <header className="pane-head">
        <Icon name="steps" size={16} />
        <span>
          {isFix ? sourceOf(stack, false).file : `${shownCommit.id} · ${shownCommit.message}`}
        </span>
        {stepIndex === STEP.remove && count === 2 && (
          <span className="toolbar-cue pane-cta">
            <Cue />
            <button className="btn primary btn-tight is-cta" onClick={removePassword}>
              {text.remove[lang]}
            </button>
          </span>
        )}
      </header>
      {stepIndex === STEP.remove && count === 3 && shownCommit.id !== history[1].id && (
        <Ask className="pane-note">{text.clickOld[lang]}</Ask>
      )}
      {stepIndex === STEP.remove && count === 3 && shownCommit.id === history[1].id && (
        <p className="pane-note is-warn" aria-live="polite">
          {text.stillThere[lang]}
        </p>
      )}
      <div className="pane-body">
        <div className="snippet">
          <div className="snippet-file">{isFix ? sourceOf(stack, false).file : shownCommit.file}</div>
          <pre className="snippet-code">
            {(isFix
              ? sourceOf(stack, false).lines.map((t, i) => ({ kind: i === 1 ? ('add' as const) : ('plain' as const), text: t }))
              : shownCommit.diff
            ).map((r, i) => (
              <span
                key={`${shownCommit.id}-${i}`}
                className={`snippet-row row-${r.kind}${r.text.includes(PASSWORD) ? ' is-leak' : ''}`}
              >
                <span className="snippet-n" aria-hidden="true">
                  {r.kind === 'add' ? '+' : r.kind === 'del' ? '-' : ' '}
                </span>
                {r.text}
                {'\n'}
              </span>
            ))}
          </pre>
        </div>
      </div>
    </section>
  )

  const run = echoes[echo]
  const logLines: { text: string; tone: string; leak?: boolean; key: number }[] = isHunt
    ? challengeLog.map((e, i) => ({ text: e.text, tone: e.tone, key: i }))
    : isFix
      ? gitleaksOutput(stack).map((t, i) => ({ text: t, tone: i === 0 ? 'cmd' : i === 1 ? 'fail' : 'muted', key: i }))
      : stepIndex === STEP.logs
        ? [
            { text: '$ ./scripts/check-db.sh', tone: 'cmd', key: 0 },
            { text: `$ ${run.command}`, tone: 'cmd', key: 1 },
            { text: run.output, tone: run.leaks ? 'fail' : 'muted', leak: run.leaks, key: 2 },
          ]
        : [
            { text: `$ git commit -m "${history[1].message}"`, tone: 'cmd', key: 0 },
            { text: `[main ${history[1].id}] ${history[1].message}`, tone: 'muted', key: 1 },
            { text: '$ git push origin main', tone: 'cmd', key: 2 },
            { text: `✓ ${text.pushed[lang]}`, tone: 'ok', key: 3 },
            ...(count === 3
              ? [
                  { text: `$ git commit -am "${history[2].message}" && git push`, tone: 'cmd', key: 4 },
                  { text: `$ git log -p ${history[1].id}`, tone: 'cmd', key: 5 },
                  { text: `+ ${history[1].diff[1].text}`, tone: 'fail', leak: true, key: 6 },
                ]
              : []),
          ]

  const logPane = (
    <section className="pane" aria-label={text.log[lang]}>
      <header className="pane-head">
        <Icon name="terminal" size={16} />
        <span>{stepIndex <= STEP.remove ? 'terminal' : text.log[lang]}</span>
        {stepIndex === STEP.logs && (
          <span className={`chip chip-${run.leaks ? 'block' : 'pass'}`}>{run.leaks ? text.leaked[lang] : text.masked[lang]}</span>
        )}
        {isFix && blocked && <span className="chip chip-block">{text.blocked[lang]}</span>}
      </header>
      {stepIndex === STEP.logs && <p className={`pane-note${run.leaks ? ' is-warn' : ' is-pass'}`}>{run.explain[lang]}</p>}
      <div className="pane-body log-rows" role="log">
        {logLines.map((l) => {
          const key = `log-${l.key}`
          const isFound = isHunt && hunt.found.includes(key)
          const cls = `log-row log-${l.tone}${l.leak || isFound ? ' is-em' : ''}${isHunt ? ' is-pickable' : ''}${isHunt && !huntDone && !isFound ? ' is-target' : ''}`
          return isHunt ? (
            <button key={key} className={cls} onClick={() => clickLog(l.key)}>
              {l.text}
            </button>
          ) : (
            <div key={key} className={cls}>
              {l.text}
            </div>
          )
        })}
        {isFix && blocked && <div className="log-row log-fail">{text.blockedLine[lang]}</div>}
      </div>
    </section>
  )

  return (
    <div className="pipeline-stage break-stage">
      {isHunt && (
        <div className="hunt-bar" aria-live="polite">
          <span className={`chip chip-${huntDone ? 'pass' : 'warn'}`}>
            {hunt.found.length} / {TOTAL_LEAKS} {text.found[lang]}
          </span>
          {!huntDone && !hunt.last ? (
            <Ask>{text.huntHint[lang]}</Ask>
          ) : (
            <span className={hunt.last ? (hunt.last.ok || huntDone ? 'is-pass' : 'is-warn') : 'muted'}>
              {huntDone ? text.solved[lang] : hunt.last?.text}
            </span>
          )}
          {huntDone && (
            <button className="btn btn-tight" onClick={() => setHunt(freshHunt)}>
              {text.restart[lang]}
            </button>
          )}
        </div>
      )}

      <svg
        className="history-track"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={text.history[lang]}
      >
        <Track d={`M ${g.x0} ${g.y} H ${lineEnd}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        {isFix && (
          <>
            <Gate x={g.gateX} y={g.y} tone={blocked ? 'block' : 'idle'} half={g.gate} height={g.gateH} />
            <Station
              x={g.newX}
              y={g.y}
              name={lang === 'fr' ? 'nouveau' : 'new'}
              fontSize={g.font}
              color={COLOR}
              state={blocked ? 'blocked' : 'idle'}
            />
          </>
        )}
        {commits.map((c, i) => (
          <Station
            key={c.id}
            x={g.xs[i]}
            y={g.y}
            name={c.id}
            role={g.roles ? c.message : undefined}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(c, i)}
            pressed={inspected === c.id}
            target={
              (isHunt && !huntDone && !hunt.found.includes(c.id)) ||
              (stepIndex === STEP.remove && count === 3 && c.id === history[1].id && shownCommit.id !== c.id)
            }
            onSelect={() => clickCommit(c)}
          />
        ))}
        <Train bindRef={motion.bindTrain} label="HEAD" color={COLOR} tone={blocked ? 'block' : 'line'} scale={g.scale} />
      </svg>

      {stepIndex === STEP.logs && (
        <div className="fix-bar">
          <div className="token-row" role="group" aria-label={text.pickCommand[lang]}>
            <Cue active={echo === 'plain'} />
            {ECHOES.map((e) => (
              <button key={e} type="button" className="btn token" aria-pressed={echo === e} onClick={() => setEcho(e)}>
                {echoes[e].label}
              </button>
            ))}
          </div>
        </div>
      )}

      {compact ? (
        <div className="break-panes is-single">
          <div className="pane-switch-row">
            <Tabs
              label={text.views[lang]}
              value={view}
              options={[
                { value: 'code' as View, label: text.code[lang] },
                { value: 'log' as View, label: stepIndex <= STEP.remove ? 'terminal' : text.log[lang] },
              ]}
              onChange={setView}
            />
          </div>
          {view === 'code' ? diffPane : logPane}
        </div>
      ) : (
        <div className="break-panes">
          {diffPane}
          {logPane}
        </div>
      )}
    </div>
  )
}
