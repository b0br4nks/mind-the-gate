import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { useCompact } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { attacksOfStep, pieces, scenarios, STEP, storyOfStep, text, type PieceKey } from './content'

const COLOR = 'var(--line-2)'

interface Pt {
  x: number
  y: number
}

/** The main line (repo, runner, registry, prod) with branches for dependencies, tools and secrets. */
const WIDE = {
  w: 840,
  h: 340,
  font: 17,
  scale: 0.8,
  at: {
    repo: { x: 100, y: 170 },
    deps: { x: 240, y: 70 },
    tools: { x: 420, y: 70 },
    runner: { x: 330, y: 170 },
    secrets: { x: 430, y: 270 },
    registry: { x: 560, y: 170 },
    prod: { x: 760, y: 170 },
  } satisfies Record<PieceKey, Pt>,
  server: { x: 560, y: 252, w: 150, h: 40 },
}

const NARROW = {
  w: 540,
  h: 340,
  font: 15,
  scale: 0.6,
  at: {
    repo: { x: 50, y: 170 },
    deps: { x: 150, y: 70 },
    tools: { x: 290, y: 70 },
    runner: { x: 220, y: 170 },
    secrets: { x: 300, y: 260 },
    registry: { x: 360, y: 170 },
    prod: { x: 490, y: 170 },
  } satisfies Record<PieceKey, Pt>,
  server: { x: 380, y: 246, w: 130, h: 36 },
}

const MAIN: PieceKey[] = ['repo', 'runner', 'registry', 'prod']
const ABOVE: PieceKey[] = ['deps', 'tools']

/** Where the attacker badge sits relative to a piece, so its arrow never crosses a label. */
const BADGE: Record<PieceKey, Pt> = {
  repo: { x: -30, y: -70 },
  deps: { x: -78, y: 30 },
  tools: { x: 78, y: 30 },
  runner: { x: -76, y: 66 },
  secrets: { x: -86, y: 20 },
  registry: { x: 0, y: -74 },
  prod: { x: 0, y: -74 },
}

/** When each story line appears: the index of the main-line station the train must have reached. */
const STORY_AT: Record<number, number[]> = {
  [STEP.intro]: [-1, -1],
  [STEP.code]: [0, 1, 3],
  [STEP.tooling]: [0, 1, 3],
  [STEP.secrets]: [1, 3, 3],
}

interface Challenge {
  q: number
  picked: PieceKey | null
  solved: boolean
}

const freshChallenge: Challenge = { q: 0, picked: null, solved: false }

export function ThreatModelStage({ lang, stepIndex, replayToken, paused, inspected, onInspect, onComplete }: StageProps) {
  const compact = useCompact()
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const x0 = g.at.repo.x
  const dists = MAIN.map((k) => g.at[k].x - x0)
  const reached = useReached(motion, dists)

  const [ch, setCh] = useState<Challenge>(freshChallenge)
  const runId = useRef(0)

  const scene = `${stepIndex}/${replayToken}/${compact}`
  const [prevScene, setPrevScene] = useState(scene)
  if (prevScene !== scene) {
    setPrevScene(scene)
    setCh(freshChallenge)
  }

  const isChallenge = stepIndex === STEP.challenge
  const rides = stepIndex === STEP.code || stepIndex === STEP.tooling || stepIndex === STEP.secrets

  const startScene = useEffectEvent(() => {
    const id = ++runId.current
    motion.set(0)
    if (!rides) return
    ;(async () => {
      if (!(await motion.wait(500)) || id !== runId.current) return
      for (let i = 1; i < MAIN.length; i++) {
        if (!(await motion.goTo(dists[i])) || id !== runId.current) return
        if (i < MAIN.length - 1 && (!(await motion.wait(350)) || id !== runId.current)) return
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

  const scenario = scenarios[ch.q]
  const right = isChallenge && !ch.solved && ch.picked === scenario.answer

  const pick = (key: PieceKey) => {
    onInspect(key)
    if (!isChallenge || ch.solved || right) return
    setCh({ ...ch, picked: key })
  }

  const next = () => {
    if (ch.q + 1 >= scenarios.length) {
      setCh({ ...ch, solved: true })
      onComplete()
    } else setCh({ q: ch.q + 1, picked: null, solved: false })
  }

  const attacks = isChallenge ? (right ? [{ piece: scenario.answer }] : []) : (attacksOfStep[stepIndex] ?? [])
  const attacked = new Set<PieceKey>(attacks.map((a) => a.piece))
  const exfil = attacks.find((a) => 'exfil' in a && a.exfil)
  const leaking = Boolean(exfil) && reached >= 1
  const prodHit = (stepIndex === STEP.code || stepIndex === STEP.tooling) && reached >= MAIN.length - 1
  const trainRed = stepIndex === STEP.code || (stepIndex === STEP.tooling && reached >= 1)

  const stateOf = (key: PieceKey): StationState => {
    if (isChallenge) {
      if (ch.picked === key) return right ? 'current' : 'blocked'
      return 'reached'
    }
    if (attacked.has(key) || (key === 'prod' && prodHit)) return 'blocked'
    if (stepIndex === STEP.intro && (key === 'secrets' || key === 'prod')) return 'current'
    return 'reached'
  }

  const at = g.at
  const branch = (from: Pt, to: Pt) => `M ${from.x} ${from.y} L ${to.x} ${to.y}`
  const story = storyOfStep[stepIndex]?.[lang] ?? []
  const storyAt = STORY_AT[stepIndex] ?? []
  const server = g.server

  return (
    <div className="pipeline-stage">
      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={pieces.map((p) => p.name[lang]).join(', ')}
      >
        <g aria-hidden="true">
          {ABOVE.map((k) => (
            <path key={k} d={branch(at[k], at.runner)} className="branch-line" />
          ))}
          <path d={branch(at.runner, at.secrets)} className="branch-line" />
        </g>
        <Track
          d={`M ${x0} ${at.repo.y} H ${at.prod.x}`}
          color={COLOR}
          bindPath={motion.bindPath}
          bindFill={motion.bindFill}
        />

        {exfil && (
          <g className={`exfil${leaking ? ' is-leaking' : ''}`} aria-hidden="true">
            <path
              className="attack-path is-exfil"
              d={`M ${at.secrets.x + 18} ${at.secrets.y} H ${server.x}`}
            />
            <rect x={server.x} y={server.y} width={server.w} height={server.h} rx="8" className="server-box" />
            <text x={server.x + server.w / 2} y={server.y + server.h / 2 + 5} textAnchor="middle" className="server-label">
              {text.unknownServer[lang]}
            </text>
          </g>
        )}

        {attacks
          .filter((a) => !('exfil' in a && a.exfil))
          .map(({ piece }) => {
            const p = at[piece]
            const o = BADGE[piece]
            const b = { x: p.x + o.x, y: p.y + o.y }
            const len = Math.hypot(o.x, o.y)
            const end = { x: p.x + (o.x / len) * 20, y: p.y + (o.y / len) * 20 }
            const start = { x: b.x - (o.x / len) * 16, y: b.y - (o.y / len) * 16 }
            return (
              <g key={piece} className="attack" aria-hidden="true">
                <path className="attack-path" d={`M ${start.x} ${start.y} L ${end.x} ${end.y}`} />
                <circle cx={b.x} cy={b.y} r="14" className="attack-badge" />
                <text x={b.x} y={b.y + 5} textAnchor="middle" className="attack-badge-mark">
                  !
                </text>
              </g>
            )
          })}

        {pieces.map((p) => {
          const pt = at[p.key]
          const above = ABOVE.includes(p.key)
          return (
            <Station
              key={p.key}
              x={pt.x}
              y={pt.y}
              name={p.name[lang]}
              labelOffset={above ? -84 : 0}
              fontSize={g.font}
              color={COLOR}
              state={stateOf(p.key)}
              pressed={inspected === p.key}
              target={isChallenge && !ch.solved && !right}
              onSelect={() => pick(p.key)}
            />
          )
        })}

        <Train bindRef={motion.bindTrain} label="v2.3.0" color={COLOR} tone={trainRed ? 'block' : 'line'} scale={g.scale} />
      </svg>

      {isChallenge ? (
        <div className="console challenge">
          <div className="challenge-body">
            {ch.solved ? (
              <>
                <p className="verdict pass">
                  <Icon name="check" /> {text.solved[lang]}
                </p>
                <button className="btn" onClick={() => setCh(freshChallenge)}>
                  {text.restart[lang]}
                </button>
              </>
            ) : (
              <>
                <div className="console-title">
                  {text.attack[lang]} {ch.q + 1} / {scenarios.length}
                </div>
                <p className="challenge-prompt">{scenario.text[lang]}</p>
                {!right && <Ask>{text.pickPiece[lang]}</Ask>}
                {ch.picked !== null && (
                  <p className={`verdict ${right ? 'pass' : 'block'}`} aria-live="polite">
                    {right ? scenario.explain[lang] : text.wrongPiece[lang]}
                  </p>
                )}
                {right && (
                  <button className="btn primary is-cta" onClick={next}>
                    {ch.q + 1 < scenarios.length ? text.next[lang] : text.finish[lang]}
                    <Icon name="right" size={16} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="console">
          <div className="console-head">
            <Icon name="terminal" size={16} />
            <span>{text.story[lang]}</span>
          </div>
          <div className="console-body" aria-live="polite">
            <pre key={scene}>
              {story.map(
                (line, i) =>
                  reached >= (storyAt[i] ?? -1) && (
                    <span key={i} className={`log-line log-${line.tone ?? 'muted'}`}>
                      {line.text}
                    </span>
                  ),
              )}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
