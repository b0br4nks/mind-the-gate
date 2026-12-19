import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Gate } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { InfoCard } from '../../components/ui/InfoCard'
import { Tabs } from '../../components/ui/Tabs'
import { useNarrowStage } from '../../lib/media'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  blockedSave,
  challengeLog,
  ECHOES,
  echoes,
  history,
  loc,
  removalLines,
  STEP,
  text,
  TOTAL_LEAKS,
  tripLines,
  type Echo,
  type Save,
  type SheetRow,
} from './content'

const COLOR = 'var(--line-2)'

/** The history line: one station per saved version, plus a blocked slot behind a gate on the fix step. */
const WIDE = { w: 880, h: 138, y: 60, x0: 40, xs: [130, 300, 470, 640], newX: 810, gateX: 728, font: 15, roles: true, scale: 0.7, gate: 16, gateH: 54 }
const NARROW = { w: 560, h: 112, y: 56, x0: 22, xs: [72, 180, 288, 396], newX: 516, gateX: 458, font: 15, roles: false, scale: 0.55, gate: 12, gateH: 46 }

type View = 'code' | 'log'

/** How many versions exist at each step, before any action. */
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
  const compact = useNarrowStage()
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const sep = lang === 'fr' ? ' : ' : ': '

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

  const saves = history.slice(0, count)
  const dist = (i: number) => g.xs[i] - g.x0
  const isFix = stepIndex === STEP.fix
  const isHunt = stepIndex === STEP.challenge
  const lineEnd = isFix ? g.newX : g.xs[Math.max(count, initialCount) - 1]

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    const head = (commitsAtStep[stepIndex] ?? 2) - 1
    motion.set(dist(head))
    if (stepIndex !== STEP.fix) return
    // Fix step: a new save tries to leave the latest version with a key in it and is stopped at the gate.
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
    ++runId.current
    setCount(3)
    setShown(history[2].id)
    onInspect(history[2].id)
    await motion.goTo(dist(2))
  }

  const clickSave = (s: Save) => {
    onInspect(s.id)
    setShown(s.id)
    if (compact) setView('code')
    if (!isHunt || hunt.found.includes(s.id)) return
    if (s.leaks) found(s.id, text.rightCommit[lang])
    else setHunt({ ...hunt, last: { ok: false, text: text.wrongCommit[lang] } })
  }

  const clickLog = (i: number) => {
    const key = `log-${i}`
    if (hunt.found.includes(key)) return
    const entry = challengeLog[i]
    if (entry.leaks) found(key, text.rightLog[lang])
    else setHunt({ ...hunt, last: { ok: false, text: (entry.masked ? text.wrongLog : text.wrongLogPlain)[lang] } })
  }

  function found(key: string, why: string) {
    const list = [...hunt.found, key]
    setHunt({ found: list, last: { ok: true, text: why } })
    if (list.length === TOTAL_LEAKS) onComplete()
  }

  const shownSave = saves.find((s) => s.id === shown) ?? saves[saves.length - 1]
  const huntDone = hunt.found.length === TOTAL_LEAKS
  const removed = stepIndex === STEP.remove && count === 3

  const stateOf = (s: Save, i: number): StationState => {
    if (isHunt) return hunt.found.includes(s.id) ? 'blocked' : 'reached'
    if (s.id === shownSave.id) return s.leaks && stepIndex !== STEP.commit ? 'blocked' : 'current'
    return i < count ? 'reached' : 'idle'
  }

  const sheetRow = (r: SheetRow, key: string, flag: boolean) => (
    <div key={key} className={`log-row sheet-row is-${r.kind}${r.leaks && flag ? ' is-em' : ''}`}>
      {r.kind !== 'plain' && <span className="row-tag">{(r.kind === 'add' ? text.added : text.removed)[lang]}</span>}
      <span className="row-text">
        {r.label[lang]}
        {sep}
        <strong>{loc(r.value, lang)}</strong>
      </span>
    </div>
  )

  /** Left pane: what a saved version contains, or the save the detector is checking. */
  const contentPane = (
    <section className="pane" aria-label={text.content[lang]}>
      <header className="pane-head is-plain">
        <span>{isFix ? blockedSave.file[lang] : `${shownSave.name[lang]} · ${shownSave.file[lang]}`}</span>
        {stepIndex === STEP.remove && count === 2 && (
          <span className="toolbar-cue pane-cta">
            <Cue />
            <button className="btn primary btn-tight is-cta" onClick={removePassword}>
              {text.remove[lang]}
            </button>
          </span>
        )}
      </header>
      {removed && shownSave.id !== history[1].id && <Ask className="pane-note">{text.clickOld[lang]}</Ask>}
      {removed && shownSave.id === history[1].id && (
        <p className="pane-note is-warn" aria-live="polite">
          {text.stillThere[lang]}
        </p>
      )}
      <div className="pane-body log-rows is-plain">
        {isFix
          ? blockedSave.rows.map((r, i) => sheetRow(r, `fix-${i}`, blocked))
          : shownSave.rows.map((r, i) => sheetRow(r, `${shownSave.id}-${i}`, true))}
      </div>
    </section>
  )

  const tripList = (lines: typeof tripLines) =>
    lines.map((l, i) => (
      <li key={i} className={`is-${l.tone}`}>
        {l.text[lang]}
      </li>
    ))

  const run = echoes[echo]
  let rightPane = null
  if (stepIndex <= STEP.remove) {
    rightPane = (
      <div className="card-panes is-stacked">
        <InfoCard title={text.trip[lang]}>
          <ol className="plain-steps is-story" key={scene}>
            {tripList(tripLines)}
            {removed && tripList(removalLines)}
          </ol>
        </InfoCard>
      </div>
    )
  } else if (stepIndex === STEP.logs) {
    rightPane = (
      <div className="card-panes is-stacked" aria-live="polite">
        <InfoCard
          title={text.log[lang]}
          chip={<span className={`chip chip-${run.leaks ? 'block' : 'pass'}`}>{run.leaks ? text.leaked[lang] : text.masked[lang]}</span>}
        >
          <dl className="fact-list">
            <dt>{text.whatHappened[lang]}</dt>
            <dd>{run.action[lang]}</dd>
            <dt>{text.inTheLog[lang]}</dt>
            <dd className={run.leaks ? 'is-block' : undefined}>{loc(run.output, lang)}</dd>
          </dl>
          <p className={`info-note${run.leaks ? ' is-block' : ''}`}>{run.explain[lang]}</p>
        </InfoCard>
      </div>
    )
  } else if (isFix) {
    rightPane = (
      <div className="card-panes is-stacked" aria-live="polite">
        <InfoCard
          title={text.detector[lang]}
          chip={blocked ? <span className="chip chip-block">{text.blocked[lang]}</span> : undefined}
        >
          {blocked ? (
            <>
              <dl className="fact-list">
                <dt>{text.foundLabel[lang]}</dt>
                <dd>{text.foundValue[lang]}</dd>
                <dt>{text.whereLabel[lang]}</dt>
                <dd>{text.whereValue[lang]}</dd>
                <dt>{text.resultLabel[lang]}</dt>
                <dd className="is-block">{text.resultValue[lang]}</dd>
              </dl>
              <p className="info-note">{text.blockedLine[lang]}</p>
            </>
          ) : (
            <p className="info-note">{text.checking[lang]}</p>
          )}
        </InfoCard>
      </div>
    )
  } else {
    rightPane = (
      <section className="pane" aria-label={text.log[lang]}>
        <header className="pane-head is-plain">
          <span>{text.log[lang]}</span>
        </header>
        <div className="pane-body log-rows is-plain" role="log">
          {challengeLog.map((e, i) => {
            const key = `log-${i}`
            const isFound = hunt.found.includes(key)
            const cls = `log-row log-${e.tone} is-pickable${isFound ? ' is-em' : ''}${!huntDone && !isFound ? ' is-target' : ''}`
            return (
              <button key={key} className={cls} onClick={() => clickLog(i)}>
                {loc(e.text, lang)}
              </button>
            )
          })}
        </div>
      </section>
    )
  }

  const rightLabel = stepIndex <= STEP.remove ? text.trip[lang] : isFix ? text.detector[lang] : text.logShort[lang]

  return (
    <div className="pipeline-stage break-stage is-plain">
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
            <Station x={g.newX} y={g.y} name={text.newSave[lang]} fontSize={g.font} color={COLOR} state={blocked ? 'blocked' : 'idle'} />
          </>
        )}
        {saves.map((s, i) => (
          <Station
            key={s.id}
            x={g.xs[i]}
            y={g.y}
            name={s.name[lang]}
            role={g.roles ? s.message[lang] : undefined}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(s, i)}
            pressed={inspected === s.id}
            target={(isHunt && !huntDone && !hunt.found.includes(s.id)) || (removed && s.id === history[1].id && shownSave.id !== s.id)}
            onSelect={() => clickSave(s)}
          />
        ))}
        <Train bindRef={motion.bindTrain} label={text.latest[lang]} color={COLOR} tone={blocked ? 'block' : 'line'} scale={g.scale} />
      </svg>

      {stepIndex === STEP.logs && (
        <div className="fix-bar">
          <div className="token-row" role="group" aria-label={text.pickCommand[lang]}>
            <Cue active={echo === 'plain'} />
            {ECHOES.map((e) => (
              <button key={e} type="button" className="btn token" aria-pressed={echo === e} onClick={() => setEcho(e)}>
                {echoes[e].label[lang]}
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
                { value: 'code' as View, label: text.content[lang] },
                { value: 'log' as View, label: rightLabel },
              ]}
              onChange={setView}
            />
          </div>
          {view === 'code' ? contentPane : rightPane}
        </div>
      ) : (
        <div className="break-panes">
          {contentPane}
          {rightPane}
        </div>
      )}
    </div>
  )
}
