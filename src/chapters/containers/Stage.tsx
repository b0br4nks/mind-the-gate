import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask, Cue } from '../../components/ui/Ask'
import { InfoCard } from '../../components/ui/InfoCard'
import { Tabs } from '../../components/ui/Tabs'
import { useNarrowStage } from '../../lib/media'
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

const total = (img: Image) => img.layers.reduce((s, l) => s + l.size, 0)

export function ContainersStage({ lang, stepIndex, replayToken, paused, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g = compact ? NARROW : WIDE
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

  const scene = `${stepIndex}/${replayToken}/${compact}`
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

  const img: Image = isChallenge ? challenge : isSlim && multi ? slim : naive({ ignore, rm })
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
  const rootShown = !isLayers && !isSecret && img.admin && (!isChallenge || hunt.found.length === TOTAL_ISSUES)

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
      aria-label={img.layers.map((l) => l.name[lang]).join(', ')}
    >
      <Track d={`M ${g.x0} ${g.y} H ${pillX}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
      <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
      {img.layers.map((l, i) => {
        const h = barH(l.size)
        const shown = i <= built
        return (
          <g key={l.key}>
            <Station
              x={xs[i]}
              y={g.y}
              name={compact ? String(i + 1) : l.name[lang]}
              fontSize={n > 7 ? g.font - 1.5 : g.font}
              color={COLOR}
              state={stateOf(i)}
              pressed={selected === i}
              target={isChallenge && !huntDone && !flagged(i)}
              ariaLabel={`${text.layer[lang]} ${i + 1}: ${l.action[lang]}`}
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
          {(img.admin ? text.admin : text.limited)[lang]}
        </text>
      </g>
      <Train bindRef={motion.bindTrain} label="v1.4.3" color={COLOR} scale={g.scale} />
    </svg>
  )

  const recipePane = (
    <section className="pane" aria-label={text.recipe[lang]}>
      <header className="pane-head is-plain">
        <span>{text.recipe[lang]}</span>
      </header>
      {isSecret && ignore && <p className="pane-note is-pass">{text.ignoreList[lang]}</p>}
      {isSlim && multi && <p className="pane-note">{text.workshop[lang]}</p>}
      <div className="pane-body log-rows is-plain">
        {img.layers.map((l, i) => {
          const isNew = l.key === 'erase'
          const tone = flagged(i) ? ' is-sink' : isNew ? ' is-add' : i === selected ? ' is-selected' : ''
          const tag = flagged(i) ? text.problem[lang] : isNew ? text.added[lang] : ''
          return (
            <button
              key={l.key}
              type="button"
              className={`log-row program-row is-pickable${tone}${isChallenge && !huntDone && !flagged(i) ? ' is-target' : ''}`}
              onClick={() => select(i)}
            >
              <span className="row-text">
                {i + 1}. {l.action[lang]}
              </span>
              {tag && <span className="row-tag">{tag}</span>}
            </button>
          )
        })}
      </div>
    </section>
  )

  const at = Math.min(selected, n - 1)
  const layer = img.layers[at]
  let sideCard = (
    <InfoCard
      title={`${text.layer[lang]} ${at + 1} · ${layer.name[lang]}`}
      chip={<span className="chip">{fmtSize(layer.size, lang)}</span>}
    >
      {isChallenge && !huntDone && !hunt.last && <Ask>{text.huntHint[lang]}</Ask>}
      {isChallenge && hunt.last && (
        <p className={`verdict ${hunt.last.ok ? 'pass' : 'warn'}`} aria-live="polite">
          {hunt.last.text}
        </p>
      )}
      {huntDone ? (
        <p className="verdict pass">{text.solved[lang]}</p>
      ) : layer.items.length ? (
        <ul className="detail-list">
          {layer.items.map((item) => (
            <li key={item.text.en} className={item.leaks ? 'is-block' : undefined}>
              {item.text[lang]}
            </li>
          ))}
        </ul>
      ) : (
        <p className="info-note">{text.noFiles[lang]}</p>
      )}
    </InfoCard>
  )
  if (isSecret) {
    sideCard = (
      <InfoCard
        title={text.attacker[lang]}
        chip={<span className={`chip chip-${ignore ? 'pass' : 'block'}`}>{(ignore ? text.safe : text.leaked)[lang]}</span>}
      >
        <ol className="plain-steps is-story" key={`${ignore}-${rm}`}>
          {extraction({ ignore, rm }).map((l) => (
            <li key={l.text.en} className={`is-${l.tone}`}>
              {l.text[lang]}
            </li>
          ))}
        </ol>
        <p className="info-note">{(ignore ? text.ignoreNote : rm ? text.rmNote : text.leakNote)[lang]}</p>
      </InfoCard>
    )
  } else if (stepIndex === STEP.scan || isSlim) {
    const light = isSlim && multi
    sideCard = (
      <InfoCard title={text.scanner[lang]}>
        <dl className="fact-list">
          <dt>{text.systemFlaws[lang]}</dt>
          <dd className={light ? undefined : 'is-block'}>{(light ? text.flawsSlim : text.flawsFull)[lang]}</dd>
          <dt>{text.componentFlaws[lang]}</dt>
          <dd>{text.noFlaw[lang]}</dd>
          <dt>{text.rights[lang]}</dt>
          <dd className={light ? undefined : 'is-block'}>{(light ? text.runsLimited : text.runsAdmin)[lang]}</dd>
          <dt>{text.weight[lang]}</dt>
          <dd>{fmtSize(total(img), lang)}</dd>
        </dl>
        <p className="info-note">{text.exampleCounts[lang]}</p>
      </InfoCard>
    )
  }
  const sidePane = (
    <div className="card-panes is-stacked" aria-live="polite">
      {sideCard}
    </div>
  )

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
    <div className="pipeline-stage break-stage layer-stage is-plain">
      {line}
      {toggles && !compact && (
        <div className="fix-bar">
          {toggles}
        </div>
      )}
      {compact ? (
        <div className="break-panes is-single">
          <div className="pane-switch-row">
            <Tabs
              label={text.recipe[lang]}
              value={view}
              options={[
                { value: 'file' as View, label: text.recipeShort[lang] },
                { value: 'side' as View, label: (isSecret ? text.attackerShort : stepIndex === STEP.scan || isSlim ? text.scannerShort : text.layer)[lang] },
              ]}
              onChange={setView}
            />
            {toggles}
          </div>
          {view === 'file' ? recipePane : sidePane}
        </div>
      ) : (
        <div className="break-panes">
          {recipePane}
          {sidePane}
        </div>
      )}
    </div>
  )
}
