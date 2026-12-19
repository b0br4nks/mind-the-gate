import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Ask } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import { useNarrowStage } from '../../lib/media'
import type { StageProps } from '../types'
import {
  alerts,
  directParents,
  edges,
  parentsOf,
  pkgOf,
  pkgs,
  STEP,
  text,
  VULN,
  type PkgId,
  type Reaction,
} from './content'

const WIDE = { w: 880, h: 318, cols: [56, 250, 490, 730], font: 14, r: 10 }
const NARROW = { w: 600, h: 318, cols: [34, 172, 350, 524], font: 13.5, r: 9 }
const Y: Record<PkgId, number> = {
  shop: 150,
  'web-framework': 45,
  'pdf-invoice': 115,
  'payment-sdk': 185,
  'test-runner': 255,
  'cookie-parse': 25,
  'http-utils': 80,
  'tiny-log': 150,
  'font-loader': 205,
  'glob-match': 265,
  'json-parse-fast': 80,
  'zip-inflate': 205,
}

type Geo = typeof WIDE

/** Room above the tree for the column titles. */
const TOP = 26
const pos = (g: Geo, id: PkgId) => ({ x: g.cols[pkgOf(id).depth], y: Y[id] + TOP })

/** Components in the order the check goes through them (the app itself is not checked). */
const CHECK_ORDER = pkgs.filter((p) => p.depth > 0).map((p) => p.id)

/** A metro-style link: straight out of the parent, a 45 degree bend near the child, straight in. */
function edgePath(g: Geo, from: PkgId, to: PkgId) {
  const a = pos(g, from)
  const b = pos(g, to)
  const dy = b.y - a.y
  const bendEnd = b.x - 26
  const bendStart = Math.max(a.x + 16, bendEnd - Math.abs(dy))
  return `M ${a.x} ${a.y} H ${bendStart} L ${bendEnd} ${b.y} H ${b.x}`
}

/** Steps from a component up to each of its ancestors, for the spreading animation. */
function hops(from: PkgId): Map<PkgId, number> {
  const out = new Map<PkgId, number>([[from, 0]])
  const queue: PkgId[] = [from]
  while (queue.length) {
    const id = queue.shift()!
    for (const p of parentsOf(id)) {
      if (!out.has(p)) {
        out.set(p, out.get(id)! + 1)
        queue.push(p)
      }
    }
  }
  return out
}

/** Every path from the app down to a component, as lists of components. */
function pathsTo(id: PkgId): PkgId[][] {
  const parents = parentsOf(id)
  if (!parents.length) return [[id]]
  return parents.flatMap((p) => pathsTo(p).map((path) => [...path, id]))
}

interface Hunt {
  a: number
  found: PkgId[]
  last: { ok: boolean; text: string } | null
  done: boolean
}
const freshHunt: Hunt = { a: 0, found: [], last: null, done: false }


export function DependenciesStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useNarrowStage()
  const g = compact ? NARROW : WIDE

  const isTree = stepIndex === STEP.tree
  const isCve = stepIndex === STEP.cve
  const isScan = stepIndex === STEP.scan
  const isFix = stepIndex === STEP.fix
  const isChallenge = stepIndex === STEP.challenge
  const [spread, setSpread] = useState(stepIndex > STEP.cve ? 9 : 0)
  const [checked, setChecked] = useState(isScan ? 0 : CHECK_ORDER.length)
  const [reaction, setReaction] = useState<Reaction | null>(null)
  const [hunt, setHunt] = useState<Hunt>(freshHunt)

  const scene = `${stepIndex}/${replayToken}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setSpread(stepIndex > STEP.cve ? 9 : 0)
    setChecked(isScan ? 0 : CHECK_ORDER.length)
    setReaction(null)
    setHunt(freshHunt)
  }

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // The flaw spreads from the vulnerable component up to the app, one level at a time.
  useEffect(() => {
    if (stepIndex !== STEP.cve) return
    if (reduced()) {
      const t = window.setTimeout(() => setSpread(9), 0)
      return () => window.clearTimeout(t)
    }
    const timers = [1, 2, 3].map((n) => window.setTimeout(() => setSpread(n), 500 + (n - 1) * 650))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [stepIndex, replayToken])

  // The check goes through the components one by one.
  useEffect(() => {
    if (stepIndex !== STEP.scan || paused || checked >= CHECK_ORDER.length) return
    const t = window.setTimeout(() => setChecked(reduced() ? CHECK_ORDER.length : checked + 1), checked === 0 ? 600 : 260)
    return () => window.clearTimeout(t)
  }, [stepIndex, replayToken, paused, checked])

  const scanDone = checked >= CHECK_ORDER.length
  const forced = reaction === 'force'
  const alert = alerts[hunt.a]
  const target: PkgId | null = isChallenge
    ? alert.pkg
    : isTree || (isScan && !scanDone) || (isFix && forced)
      ? null
      : VULN.pkg
  const reach = target ? hops(target) : new Map<PkgId, number>()
  const hit = (id: PkgId) => reach.has(id) && spread > reach.get(id)!
  const wanted = isChallenge ? directParents(alert.pkg) : []
  const huntSolved = isChallenge && wanted.every((p) => hunt.found.includes(p))
  const label = (id: PkgId) => pkgOf(id).label[lang]

  const clickPkg = (id: PkgId) => {
    onInspect(id)
    if (!isChallenge || huntSolved || hunt.done) return
    const p = pkgOf(id)
    if (p.depth !== 1) {
      setHunt({ ...hunt, last: { ok: false, text: p.depth === 0 ? text.pickDirect[lang] : text.notDirect[lang] } })
      return
    }
    if (!wanted.includes(id)) {
      setHunt({ ...hunt, last: { ok: false, text: `${label(id)} ${text.notThisOne[lang]}` } })
      return
    }
    if (hunt.found.includes(id)) return
    const found = [...hunt.found, id]
    const all = wanted.every((w) => found.includes(w))
    setHunt({ ...hunt, found, last: { ok: true, text: all ? alert.done[lang] : text.goodOne[lang] } })
  }

  const nextAlert = () => {
    if (hunt.a + 1 >= alerts.length) {
      setHunt({ ...hunt, done: true })
      onComplete()
    } else setHunt({ a: hunt.a + 1, found: [], last: null, done: false })
  }

  const onKey = (e: KeyboardEvent, id: PkgId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      clickPkg(id)
    }
  }

  /** Challenge: the chosen components still to check are drawn as things to click. */
  const isTarget = (id: PkgId) =>
    isChallenge && !hunt.done && !huntSolved && pkgOf(id).depth === 1 && !hunt.found.includes(id)

  const nodeClass = (id: PkgId) => {
    const p = pkgOf(id)
    const parts = ['dep-node']
    if (p.dev) parts.push('is-dev')
    if (isChallenge && hunt.found.includes(id)) parts.push('is-found')
    else if (id === target && hit(id)) parts.push('is-vuln')
    else if (hit(id)) parts.push('is-hit')
    else if (isScan && CHECK_ORDER.indexOf(id) >= 0 && CHECK_ORDER.indexOf(id) < checked) parts.push('is-checked')
    if (isFix && forced && id === VULN.pkg) parts.push('is-fixed')
    if (inspected === id) parts.push('is-pressed')
    if (isTarget(id)) parts.push('is-target')
    return parts.join(' ')
  }

  const showVersion = (id: PkgId) => id === VULN.pkg && (isCve || isScan || isFix)
  const version = (id: PkgId) => (id === VULN.pkg && forced ? VULN.fixed : pkgOf(id).version)

  const tree = (
    <svg
      className="stage-svg dep-tree"
      viewBox={`0 0 ${g.w} ${g.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={pkgs.map((p) => p.label[lang]).join(', ')}
    >
      <g aria-hidden="true">
        {[1, 2].map((d) => (
          <text key={d} className="dep-col" x={g.cols[d]} y="14" textAnchor="middle">
            {d === 1 ? text.chosenCol[lang] : text.broughtCol[lang]}
          </text>
        ))}
      </g>
      {edges.map(([p, c]) => (
        <path
          key={`${p}-${c}`}
          d={edgePath(g, p, c)}
          className={`dep-edge${pkgOf(c).dev ? ' is-dev' : ''}${hit(p) && reach.has(c) ? ' is-red' : ''}`}
          aria-hidden="true"
        />
      ))}
      {edges
        .filter(([p, c]) => hit(p) && reach.has(c))
        .map(([p, c]) => (
          <path key={`a-${p}-${c}`} d={edgePath(g, p, c)} className="attack-path" aria-hidden="true" />
        ))}
      {pkgs.map((p) => {
        const { x, y } = pos(g, p.id)
        const app = p.depth === 0
        return (
          <g
            key={p.id}
            className={nodeClass(p.id)}
            role="button"
            tabIndex={0}
            aria-pressed={inspected === p.id}
            aria-label={`${p.label[lang]}: ${p.role[lang]}`}
            onClick={() => clickPkg(p.id)}
            onKeyDown={(e) => onKey(e, p.id)}
          >
            <circle className="dep-halo" cx={x} cy={y} r={g.r + 9} />
            {isTarget(p.id) && <circle className="target-ring" cx={x} cy={y} r={g.r + 6} />}
            {app ? (
              <rect className="dep-dot" x={x - 12} y={y - 12} width="24" height="24" rx="5" />
            ) : (
              <circle className="dep-dot" cx={x} cy={y} r={g.r} />
            )}
            <text className="dep-name" x={x} y={y + g.r + 15} textAnchor="middle" fontSize={g.font}>
              {p.label[lang]}
            </text>
            {showVersion(p.id) && (
              <text className="dep-version" x={x} y={y - g.r - 7} textAnchor="middle" fontSize={g.font - 2}>
                {version(p.id)}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )

  const nameChips = (ids: PkgId[]) => (
    <div className="name-chips">
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          className={`name-chip${pkgOf(id).dev ? ' is-dev' : ''}`}
          aria-pressed={inspected === id}
          onClick={() => onInspect(id)}
        >
          {label(id)}
        </button>
      ))}
    </div>
  )

  const vulnPaths = pathsTo(VULN.pkg)
  const checkChip = (ok: boolean, running = false) => (
    <span className={`chip chip-${running ? 'warn' : ok ? 'pass' : 'block'}`}>
      {running ? text.scanning[lang] : ok ? text.passed[lang] : text.blocked[lang]}
    </span>
  )

  let cards: ReactNode = null
  if (isTree) {
    const chosen = pkgs.filter((p) => p.depth === 1).map((p) => p.id)
    const brought = pkgs.filter((p) => p.depth > 1).map((p) => p.id)
    cards = (
      <>
        <InfoCard title={text.chosenTitle[lang]} chip={<span className="chip chip-line">{chosen.length}</span>}>
          {nameChips(chosen)}
        </InfoCard>
        <InfoCard title={text.shippedTitle[lang]} chip={<span className="chip chip-warn">{brought.length}</span>}>
          {nameChips(brought)}
          <p className="info-note">{text.inventoryNote[lang]}</p>
        </InfoCard>
      </>
    )
  } else if (isCve) {
    cards = (
      <>
        <InfoCard title={text.bulletin[lang]} chip={<span className="chip chip-block">{text.critical[lang]}</span>}>
          <dl className="fact-list">
            <dt>{text.component[lang]}</dt>
            <dd>{label(VULN.pkg)}</dd>
            <dt>{text.risk[lang]}</dt>
            <dd>{text.riskText[lang]}</dd>
            <dt>{text.fixedIn[lang]}</dt>
            <dd>
              {text.version[lang]} {VULN.fixed}
            </dd>
          </dl>
        </InfoCard>
        <InfoCard title={text.atHome[lang]} chip={<span className="chip chip-block">{vulnPaths.length}</span>}>
          <p className="info-note">
            {vulnPaths.length} {text.paths[lang]}
          </p>
          {vulnPaths.map((path) => (
            <p key={path.join('>')} className={`path-row${spread >= 3 ? ' is-red' : ''}`}>
              {path.map((id, i) => (
                <span key={id}>
                  {i > 0 && <Icon name="right" size={14} />}
                  {label(id)}
                </span>
              ))}
            </p>
          ))}
        </InfoCard>
      </>
    )
  } else if (isScan) {
    cards = (
      <>
        <InfoCard title={text.check[lang]} chip={checkChip(false, !scanDone)}>
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${(checked / CHECK_ORDER.length) * 100}%` }} />
          </div>
          <p className="info-note">
            {checked} / {CHECK_ORDER.length} {text.checked[lang]}
          </p>
          {scanDone && <p className="verdict block">{text.scanVerdict[lang]}</p>}
        </InfoCard>
        {scanDone && (
          <InfoCard title={text.bulletin[lang]}>
            <p>{text.scanAdvice[lang]}</p>
            <p className="info-note">{text.scanLimit[lang]}</p>
          </InfoCard>
        )}
      </>
    )
  } else if (isFix) {
    cards = (
      <>
        <InfoCard title={text.reactTitle[lang]}>
          {!reaction && <Ask>{text.react[lang]}</Ask>}
          <div className="choice-row" role="group" aria-label={text.react[lang]}>
            {(['wait', 'force'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`btn${reaction === r ? (r === 'force' ? ' is-right' : ' is-wrong') : ''}`}
                aria-pressed={reaction === r}
                onClick={() => setReaction(r)}
              >
                {text[r][lang]}
              </button>
            ))}
          </div>
          {reaction && (
            <p className={`verdict ${forced ? 'pass' : 'block'}`} aria-live="polite">
              {forced ? text.forceOutcome[lang] : text.waitOutcome[lang]}
            </p>
          )}
        </InfoCard>
        <InfoCard title={text.check[lang]} chip={checkChip(forced)}>
          <dl className="fact-list">
            <dt>{text.component[lang]}</dt>
            <dd>
              {label(VULN.pkg)} {version(VULN.pkg)}
            </dd>
          </dl>
        </InfoCard>
      </>
    )
  }

  const challengePane = isChallenge && (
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
              {text.alert[lang]} {hunt.a + 1} / {alerts.length}
            </span>
            <span className={`chip chip-${huntSolved ? 'pass' : 'warn'}`}>
              {hunt.found.length} / {wanted.length}
            </span>
          </div>
          <p className="challenge-prompt">{alert.summary[lang]}</p>
          {!huntSolved && <Ask>{text.pickDirect[lang]}</Ask>}
          {hunt.last && (
            <p className={`verdict ${hunt.last.ok ? 'pass' : 'block'}`} aria-live="polite">
              {hunt.last.text}
            </p>
          )}
          {huntSolved && (
            <button className="btn primary is-cta" onClick={nextAlert}>
              {hunt.a + 1 < alerts.length ? text.nextAlert[lang] : text.finish[lang]}
              <Icon name="right" size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  )

  return (
    <div className={`pipeline-stage break-stage dep-stage is-plain${compact ? ' is-compact' : ''}`}>
      {tree}
      {isChallenge ? challengePane : <div className="card-panes">{cards}</div>}
    </div>
  )
}
