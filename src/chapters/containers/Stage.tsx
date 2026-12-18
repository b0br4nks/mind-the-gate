import { useEffect, useEffectEvent, useRef, useState } from 'react'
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
import type { StageProps } from '../types'
import {
  challenge,
  extraction,
  fmtSize,
  issueFound,
  naive,
  slim,
  STEP,
  text,
  TOTAL_ISSUES,
  trivyOutput,
  type Image,
  type Issue,
} from './content'

const COLOR = 'var(--line-2)'
const WIDE = { w: 880, h: 214, y: 48, x0: 36, first: 100, last: 660, end: 800, font: 14, scale: 0.62, bar: 70 }
const NARROW = { w: 560, h: 214, y: 48, x0: 18, first: 52, last: 390, end: 504, font: 13, scale: 0.5, bar: 70 }
const BAR_TOP = 104

type View = 'file' | 'side'
type Hunt = { found: number[]; last: { ok: boolean; text: string } | null }
const freshHunt: Hunt = { found: [], last: null }

/** Keyword of a Dockerfile instruction, used as the station name. */
const keyword = (instr: string) => instr.split(' ')[0]
const total = (img: Image) => img.layers.reduce((s, l) => s + l.size, 0)

export function ContainersStage({ lang, stepIndex, replayToken, paused, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const stack = useStack()
  const motion = useTrackMotion()

  const isLayers = stepIndex === STEP.layers
  const isSecret = stepIndex === STEP.secret
  const isSlim = stepIndex === STEP.slim
  const isChallenge = stepIndex === STEP.challenge

  const [ignore, setIgnore] = useState(false)
  const [rm, setRm] = useState(false)
  const [multi, setMulti] = useState(false)
  const [selected, setSelected] = useState(2)
  const [hunt, setHunt] = useState<Hunt>(freshHunt)
  const [view, setView] = useState<View>('side')
  const runId = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}/${stack}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setIgnore(false)
    setRm(false)
    setMulti(false)
    setSelected(isChallenge ? 0 : 2)
    setHunt(freshHunt)
    setView('side')
  }

  const img: Image = isChallenge ? challenge(stack) : isSlim && multi ? slim(stack) : naive(stack, { ignore, rm })
  const n = img.layers.length
  const xs = img.layers.map((_, i) => (n === 1 ? g.first : g.first + ((g.last - g.first) * i) / (n - 1)))
  const dists = xs.map((x) => x - g.x0)
  // The train stops with its nose against the image pill.
  const pillX = g.end - 50
  const endDist = pillX - 8 - 38 * g.scale - g.x0
  const reached = useReached(motion, dists)
  const built = isLayers ? reached : n - 1

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    if (!isLayers) {
      motion.set(endDist, { complete: true })
      return
    }
    motion.set(0)
    ;(async () => {
      for (const d of [...dists, endDist]) {
        // The last hop finishes the build: the whole line up to the image fills.
        if (!(await motion.goTo(d, { duration: 520, complete: d === endDist })) || id !== runId.current) return
        if (!(await motion.wait(220)) || id !== runId.current) return
      }
    })()
  })

  useEffect(() => {
    startScene()
  }, [stepIndex, replayToken, compact])

  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])

  // When the image changes shape (a layer added or removed), keep the train at the end of the line.
  useEffect(() => {
    if (!isLayers) motion.set(endDist, { complete: true })
  }, [n, isLayers, motion, endDist])

  const visibleIssues: Issue[] = isSecret ? ['secret'] : stepIndex === STEP.scan || (isSlim && !multi) ? ['base'] : []
  const flagged = (i: number) => {
    const issue = img.layers[i].issue
    if (isChallenge) return hunt.found.includes(i)
    return !!issue && visibleIssues.includes(issue)
  }
  const rootShown = !isLayers && !isSecret && img.user === 'root' && (!isChallenge || hunt.found.length === TOTAL_ISSUES)

  const select = (i: number) => {
    setSelected(i)
    onInspect(`layer-${i}`)
    if (compact) setView('side')
    if (!isChallenge || hunt.found.includes(i) || hunt.found.length === TOTAL_ISSUES) return
    const issue = img.layers[i].issue
    if (issue === 'latest' || issue === 'env' || issue === 'root') {
      const found = [...hunt.found, i]
      setHunt({ found, last: { ok: true, text: issueFound[issue][lang] } })
      if (found.length === TOTAL_ISSUES) onComplete()
    } else setHunt({ ...hunt, last: { ok: false, text: text.fine[lang] } })
  }

  const stateOf = (i: number): StationState => {
    if (flagged(i)) return 'blocked'
    if (i > built) return 'idle'
    return i === selected ? 'current' : 'reached'
  }

  const barH = (size: number) => (size === 0 ? 2 : 4 + (g.bar - 4) * Math.sqrt(Math.min(size, 430) / 430))
  const huntDone = hunt.found.length === TOTAL_ISSUES

  const line = (
    <svg
      className="stage-svg layer-line"
      viewBox={`0 0 ${g.w} ${g.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={img.layers.map((l) => l.instr).join(', ')}
    >
      <Track d={`M ${g.x0} ${g.y} H ${pillX}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
      <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
      {img.layers.map((l, i) => {
        const h = barH(l.size)
        const shown = i <= built
        return (
          <g key={`${l.instr}-${i}`}>
            <Station
              x={xs[i]}
              y={g.y}
              name={keyword(l.instr)}
              fontSize={g.font}
              color={COLOR}
              state={stateOf(i)}
              pressed={selected === i}
              target={isChallenge && !huntDone && !flagged(i)}
              ariaLabel={`${text.layer[lang]} ${i + 1}: ${l.instr}`}
              onSelect={() => select(i)}
            />
            <g className={`layer-bar${shown ? ' is-shown' : ''}${flagged(i) ? ' is-flagged' : ''}`} aria-hidden="true">
              <rect x={xs[i] - 9} y={BAR_TOP} width="18" height={h} rx="3" />
              <text x={xs[i]} y={BAR_TOP + h + 15} textAnchor="middle" fontSize={g.font - 2}>
                {fmtSize(l.size, lang)}
              </text>
            </g>
            {flagged(i) && (
              <g className="attack-badge" aria-hidden="true">
                <circle cx={xs[i] + 15} cy={g.y - 20} r="9" />
                <text className="attack-badge-mark" x={xs[i] + 15} y={g.y - 15} textAnchor="middle" fontSize="13">
                  !
                </text>
              </g>
            )}
          </g>
        )
      })}
      <g className={`image-pill${rootShown ? ' is-root' : ''}`} aria-hidden="true">
        <rect x={pillX} y={g.y - 26} width={compact ? 100 : 116} height="64" rx="14" />
        <text x={g.end + (compact ? 0 : 8)} y={g.y - 6} textAnchor="middle" className="image-pill-title">
          {text.image[lang]}
        </text>
        <text x={g.end + (compact ? 0 : 8)} y={g.y + 13} textAnchor="middle">
          {isLayers && built < n - 1 ? '…' : fmtSize(total(img), lang)}
        </text>
        <text x={g.end + (compact ? 0 : 8)} y={g.y + 30} textAnchor="middle" className="image-pill-user">
          USER {img.user}
        </text>
      </g>
      <Train bindRef={motion.bindTrain} label="build" color={COLOR} scale={g.scale} />
    </svg>
  )

  const filePane = (
    <section className="pane" aria-label="Dockerfile">
      <header className="pane-head">
        <Icon name="steps" size={16} />
        <span>Dockerfile</span>
      </header>
      {isSecret && ignore && (
        <p className="pane-note is-pass">
          <code>.dockerignore</code> : .env · .git · node_modules
        </p>
      )}
      <div className="pane-body">
        <pre className="snippet-code is-wrap">
          {img.buildStage && (
            <>
              {img.buildStage.map((t, i) => (
                <span key={`b${i}`} className="snippet-row is-build">
                  <span className="snippet-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  {t}
                  {'\n'}
                </span>
              ))}
              <span className="snippet-row is-build">
                <span className="snippet-n" aria-hidden="true" />
                {`# ${text.buildStage[lang]}`}
                {'\n'}
              </span>
            </>
          )}
          {img.layers.map((l, i) => (
            <span
              key={i}
              className={`snippet-row is-pickable${isChallenge && !huntDone && !flagged(i) ? ' is-target' : ''}${flagged(i) ? ' is-sink' : i === selected ? ' is-marked-soft' : ''}${isSecret && rm && l.instr.startsWith('RUN rm') ? ' row-add' : ''}`}
              onClick={() => select(i)}
            >
              <span className="snippet-n" aria-hidden="true">
                {(img.buildStage?.length ?? 0) + i + 1}
              </span>
              {l.instr}
              {'\n'}
            </span>
          ))}
        </pre>
      </div>
    </section>
  )

  const logRows = (lines: { text: string; tone?: string }[]) => (
    <div className="pane-body log-rows" role="log">
      {lines.map((l, i) => (
        <div key={i} className={`log-row log-${l.tone ?? 'muted'}`}>
          {l.text}
        </div>
      ))}
    </div>
  )

  const layer = img.layers[Math.min(selected, n - 1)]
  const layerPane = (
    <section className="pane" aria-label={text.layer[lang]}>
      <header className="pane-head">
        <Icon name="layers" size={16} />
        <span>
          {text.layer[lang]} {Math.min(selected, n - 1) + 1} · {keyword(layer.instr)}
        </span>
        <span className="chip chip-warn">{fmtSize(layer.size, lang)}</span>
      </header>
      {isChallenge && !huntDone && !hunt.last && <Ask className="pane-note">{text.huntHint[lang]}</Ask>}
      {isChallenge && (huntDone || hunt.last) && (
        <p className={`pane-note${hunt.last ? (hunt.last.ok ? ' is-pass' : ' is-warn') : ''}`} aria-live="polite">
          {huntDone ? text.solved[lang] : hunt.last?.text}
        </p>
      )}
      {logRows([
        { text: layer.instr, tone: 'cmd' },
        ...(layer.files.length ? layer.files.map((f) => ({ text: f, tone: f.startsWith('app/.env') || f.startsWith('src/.env') ? 'fail' : 'muted' })) : [{ text: text.noFiles[lang], tone: 'muted' }]),
      ])}
    </section>
  )

  let sidePane = layerPane
  if (isSecret) {
    const leak = !ignore
    sidePane = (
      <section className="pane" aria-label={text.attacker[lang]}>
        <header className="pane-head">
          <Icon name="terminal" size={16} />
          <span>{text.attacker[lang]}</span>
          <span className={`chip chip-${leak ? 'block' : 'pass'}`}>{leak ? '.env' : 'ok'}</span>
        </header>
        <p className={`pane-note ${leak ? 'is-warn' : 'is-pass'}`}>
          {ignore ? text.ignoreNote[lang] : rm ? text.rmNote[lang] : text.leakNote[lang]}
        </p>
        {logRows(extraction(stack, { ignore, rm }))}
      </section>
    )
  } else if (stepIndex === STEP.scan || isSlim) {
    sidePane = (
      <section className="pane" aria-label={text.scanner[lang]}>
        <header className="pane-head">
          <Icon name="terminal" size={16} />
          <span>{text.scanner[lang]} · trivy</span>
          {isSlim && (
            <span className={`chip chip-${multi ? 'pass' : 'block'}`}>
              {fmtSize(total(img), lang)} · USER {img.user}
            </span>
          )}
        </header>
        <p className="pane-note">{text.exampleCounts[lang]}</p>
        {logRows(trivyOutput(stack, isSlim && multi))}
      </section>
    )
  }

  const toggles = isSecret ? (
    <div className="toggle-row">
      <Cue active={!ignore} />
      <button className={`btn btn-tight${rm ? ' is-on' : ' is-cta'}`} aria-pressed={rm} onClick={() => setRm(!rm)}>
        {text.rmToggle[lang]}
      </button>
      <button className={`btn btn-tight${ignore ? ' is-on' : ' is-cta'}`} aria-pressed={ignore} onClick={() => setIgnore(!ignore)}>
        {text.ignoreToggle[lang]}
      </button>
    </div>
  ) : isSlim ? (
    <div className="token-row" role="group" aria-label={text.buildMode[lang]}>
      <Cue active={!multi} />
      <button type="button" className="btn token" aria-pressed={!multi} onClick={() => setMulti(false)}>
        {text.single[lang]}
      </button>
      <button type="button" className="btn token" aria-pressed={multi} onClick={() => setMulti(true)}>
        {text.multi[lang]}
      </button>
    </div>
  ) : isChallenge ? (
    <span className={`chip chip-${huntDone ? 'pass' : 'warn'}`}>
      {hunt.found.length} / {TOTAL_ISSUES} {text.found[lang]}
    </span>
  ) : null

  return (
    <div className="pipeline-stage break-stage layer-stage">
      {line}
      {toggles && !compact && (
        <div className="fix-bar">
          {toggles}
          {isChallenge && huntDone && (
            <button className="btn btn-tight" onClick={() => setHunt(freshHunt)}>
              {text.restart[lang]}
            </button>
          )}
        </div>
      )}
      {compact ? (
        <div className="break-panes is-single">
          <div className="pane-switch-row">
            <Tabs
              label="Dockerfile"
              value={view}
              options={[
                { value: 'file' as View, label: 'Dockerfile' },
                { value: 'side' as View, label: isSecret ? text.attacker[lang] : stepIndex === STEP.scan || isSlim ? text.scanner[lang] : text.layer[lang] },
              ]}
              onChange={setView}
            />
            {toggles}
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
