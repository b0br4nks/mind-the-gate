import { useEffect, useState, type KeyboardEvent } from 'react'
import { Ask, Cue } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { Tabs } from '../../components/ui/Tabs'
import { useCompact } from '../../lib/media'
import { useStack, type Stack } from '../../lib/prefs'
import type { StageProps } from '../types'
import {
  alerts,
  directParents,
  edges,
  forceCommand,
  manifest,
  parentsOf,
  pkgOf,
  pkgs,
  scanOutput,
  STEP,
  text,
  VULN,
  type PkgId,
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

type View = 'left' | 'right'
type Geo = typeof WIDE

/** Room above the tree for the column titles. */
const TOP = 26
const pos = (g: Geo, id: PkgId) => ({ x: g.cols[pkgOf(id).depth], y: Y[id] + TOP })

/** A metro-style link: straight out of the parent, a 45 degree bend near the child, straight in. */
function edgePath(g: Geo, from: PkgId, to: PkgId) {
  const a = pos(g, from)
  const b = pos(g, to)
  const dy = b.y - a.y
  const bendEnd = b.x - 26
  const bendStart = Math.max(a.x + 16, bendEnd - Math.abs(dy))
  return `M ${a.x} ${a.y} H ${bendStart} L ${bendEnd} ${b.y} H ${b.x}`
}

/** Steps from a package up to each of its ancestors, for the spreading animation. */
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

/** `npm ls`, `pip freeze` or `go list -m all`: everything that ends up installed. */
function installed(stack: Stack): string[] {
  if (stack === 'node')
    return [
      '$ npm ls --all',
      'shop@1.4.3',
      '├─┬ web-framework@5.0.2',
      '│ ├── cookie-parse@0.6.0',
      '│ └─┬ http-utils@1.8.2',
      '│   └── json-parse-fast@0.9.4',
      '├─┬ pdf-invoice@3.2.0',
      '│ ├─┬ font-loader@2.1.0',
      '│ │ └── zip-inflate@1.0.3',
      '│ └── tiny-log@1.3.1',
      '├─┬ payment-sdk@2.8.1',
      '│ ├── http-utils@1.8.2 deduped',
      '│ └── tiny-log@1.3.1 deduped',
      '└─┬ test-runner@9.1.0',
      '  └── glob-match@4.0.1',
    ]
  if (stack === 'python')
    return ['$ pip freeze', ...pkgs.filter((p) => p.depth > 0).map((p) => `${p.id}==${p.version}`).sort()]
  const major = (v: string) => (Number(v.split('.')[0]) > 1 ? `/v${v.split('.')[0]}` : '')
  return [
    '$ go list -m all',
    'example.com/shop',
    ...pkgs
      .filter((p) => p.depth > 0)
      .map((p) => `example.com/${p.id.replace(/-/g, '')}${major(p.version)} v${p.version}`)
      .sort(),
  ]
}

interface Hunt {
  a: number
  found: PkgId[]
  last: { ok: boolean; text: string } | null
  done: boolean
}
const freshHunt: Hunt = { a: 0, found: [], last: null, done: false }

export function DependenciesStage({ lang, stepIndex, replayToken, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const stack = useStack()

  const isTree = stepIndex === STEP.tree
  const isFix = stepIndex === STEP.fix
  const isChallenge = stepIndex === STEP.challenge
  const [spread, setSpread] = useState(stepIndex > STEP.cve ? 9 : 0)
  const [forced, setForced] = useState(false)
  const [hunt, setHunt] = useState<Hunt>(freshHunt)
  const [view, setView] = useState<View>('right')

  const scene = `${stepIndex}/${replayToken}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setSpread(stepIndex > STEP.cve ? 9 : 0)
    setForced(false)
    setHunt(freshHunt)
    setView('right')
  }

  // The flaw spreads from the vulnerable package up to the app, one level at a time.
  useEffect(() => {
    if (stepIndex !== STEP.cve) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      const t = window.setTimeout(() => setSpread(9), 0)
      return () => window.clearTimeout(t)
    }
    const timers = [1, 2, 3].map((n) => window.setTimeout(() => setSpread(n), 500 + (n - 1) * 650))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [stepIndex, replayToken])

  const alert = alerts[hunt.a]
  const target: PkgId | null = isChallenge ? alert.pkg : isTree ? null : forced ? null : VULN.pkg
  const reach = target ? hops(target) : new Map<PkgId, number>()
  const hit = (id: PkgId) => reach.has(id) && spread > reach.get(id)!
  const wanted = isChallenge ? directParents(alert.pkg) : []
  const huntSolved = isChallenge && wanted.every((p) => hunt.found.includes(p))

  const clickPkg = (id: PkgId) => {
    onInspect(id)
    if (compact) setView('left')
    if (!isChallenge || huntSolved || hunt.done) return
    const p = pkgOf(id)
    if (p.depth !== 1) {
      setHunt({ ...hunt, last: { ok: false, text: p.depth === 0 ? text.pickDirect[lang] : text.notDirect[lang] } })
      return
    }
    if (!wanted.includes(id)) {
      setHunt({ ...hunt, last: { ok: false, text: `${id} ${text.notThisOne[lang]}` } })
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

  const nodeClass = (id: PkgId) => {
    const p = pkgOf(id)
    const parts = ['dep-node']
    if (p.dev) parts.push('is-dev')
    if (isChallenge && hunt.found.includes(id)) parts.push('is-found')
    else if (id === target && hit(id)) parts.push('is-vuln')
    else if (hit(id)) parts.push('is-hit')
    if (isFix && forced && id === VULN.pkg) parts.push('is-fixed')
    if (inspected === id) parts.push('is-pressed')
    if (isTarget(id)) parts.push('is-target')
    return parts.join(' ')
  }
  /** Challenge: the direct dependencies still to check are drawn as things to click. */
  function isTarget(id: PkgId) {
    return isChallenge && !hunt.done && !huntSolved && pkgOf(id).depth === 1 && !hunt.found.includes(id)
  }

  const version = (id: PkgId) => (id === VULN.pkg && forced ? VULN.fixed : pkgOf(id).version)

  const tree = (
    <svg
      className="stage-svg dep-tree"
      viewBox={`0 0 ${g.w} ${g.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={pkgs.map((p) => p.id).join(', ')}
    >
      <g aria-hidden="true">
        {[1, 2].map((d) => (
          <text key={d} className="dep-col" x={g.cols[d]} y="14" textAnchor="middle">
            {d === 1 ? text.direct[lang] : text.transitive[lang]}
          </text>
        ))}
      </g>
      {edges.map(([p, c]) => {
        const red = hit(p) && reach.has(c)
        return (
          <path
            key={`${p}-${c}`}
            d={edgePath(g, p, c)}
            className={`dep-edge${pkgOf(c).dev ? ' is-dev' : ''}${red ? ' is-red' : ''}`}
            aria-hidden="true"
          />
        )
      })}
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
            aria-label={`${p.id} ${version(p.id)}`}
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
              {p.id}
            </text>
            {(p.id === VULN.pkg || app) && (
              <text className="dep-version" x={x} y={y - g.r - 7} textAnchor="middle" fontSize={g.font - 2}>
                {version(p.id)}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )

  // Left pane: the manifest. Right pane: what the step adds.
  const man = manifest(stack, forced)
  const manifestPane = (
    <section className="pane" aria-label={man.file}>
      <header className="pane-head">
        <Icon name="steps" size={16} />
        <span>{man.file}</span>
        {isFix && (
          <span className="toolbar-cue pane-cta">
            {!forced && <Cue />}
            <button className={`btn btn-tight${forced ? '' : ' primary is-cta'}`} onClick={() => setForced(!forced)}>
              {forced ? text.undo[lang] : text.force[lang]}
            </button>
          </span>
        )}
      </header>
      {isTree && <p className="pane-note">{text.manifestNote[lang]}</p>}
      <div className="pane-body">
        <pre className="snippet-code is-wrap">
          {man.lines.map((l, i) => (
            <span key={i} className={`snippet-row${l.add ? ' row-add' : ''}`}>
              <span className="snippet-n" aria-hidden="true">
                {l.add ? '+' : i + 1}
              </span>
              {l.text.replace(/\t/g, '    ') || ' '}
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

  const scan = scanOutput(stack, forced)
  const vulnPaths = directParents(VULN.pkg).map((d) => `shop → ${d} → ${VULN.pkg}`)
  let rightPane = null
  if (isTree) {
    const list = installed(stack)
    rightPane = (
      <section className="pane" aria-label={text.lockFile[lang]}>
        <header className="pane-head">
          <Icon name="package" size={16} />
          <span>{text.lockFile[lang]}</span>
          <span className="chip chip-warn">
            4 {text.chosen[lang]} · 11 {text.installed[lang]}
          </span>
        </header>
        {logRows(list.map((t, i) => ({ text: t, tone: i === 0 ? 'cmd' : 'muted' })))}
      </section>
    )
  } else if (stepIndex === STEP.cve) {
    rightPane = (
      <section className="pane" aria-label={text.bulletin[lang]}>
        <header className="pane-head">
          <Icon name="spark" size={16} />
          <span>
            {text.bulletin[lang]} · {VULN.id}
          </span>
          <span className="chip chip-block">critical</span>
        </header>
        <p className="pane-note is-warn">{text.bulletinText[lang]}</p>
        {logRows([
          { text: `${vulnPaths.length} ${text.paths[lang]}`, tone: 'muted' },
          ...vulnPaths.map((t) => ({ text: t, tone: spread >= 3 ? 'fail' : 'muted' })),
        ])}
      </section>
    )
  } else if (!isChallenge) {
    rightPane = (
      <section className="pane" aria-label={text.scanner[lang]}>
        <header className="pane-head">
          <Icon name="terminal" size={16} />
          <span>{text.scanner[lang]}</span>
          <span className={`chip chip-${forced ? 'pass' : 'block'}`}>{forced ? text.clean[lang] : text.vulnerable[lang]}</span>
        </header>
        {logRows(isFix && forced ? [{ text: `$ ${forceCommand[stack]}`, tone: 'cmd' }, ...scan] : scan)}
      </section>
    )
  }

  const challengePane = isChallenge && (
    <div className="console challenge">
      {hunt.done ? (
        <div className="challenge-body">
          <p className="verdict pass">
            <Icon name="check" /> {text.solved[lang]}
          </p>
          <button className="btn" onClick={() => setHunt(freshHunt)}>
            {text.restart[lang]}
          </button>
        </div>
      ) : (
        <div className="challenge-body">
          <div className="place-row">
            <span className="console-title">
              {text.alert[lang]} {hunt.a + 1} / {alerts.length} · {alert.id}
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
    <div className="pipeline-stage break-stage dep-stage">
      {tree}
      {isChallenge ? (
        challengePane
      ) : compact ? (
        <div className="break-panes is-single">
          <div className="pane-switch-row">
            <Tabs
              label={man.file}
              value={view}
              options={[
                { value: 'left' as View, label: man.file },
                { value: 'right' as View, label: isTree ? text.lockFile[lang] : stepIndex === STEP.cve ? text.bulletin[lang] : text.scanner[lang] },
              ]}
              onChange={setView}
            />
            {isFix && view === 'right' && (
              <button className={`btn btn-tight${forced ? '' : ' primary is-cta'}`} onClick={() => setForced(!forced)}>
                {forced ? text.undo[lang] : text.force[lang]}
              </button>
            )}
          </div>
          {view === 'left' ? manifestPane : rightPane}
        </div>
      ) : (
        <div className="break-panes">
          {manifestPane}
          {rightPane}
        </div>
      )}
    </div>
  )
}
