import { useState } from 'react'
import { Leak } from '../../components/metro/Leak'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask } from '../../components/ui/Ask'
import { Icon } from '../../components/ui/Icon'
import { InfoCard } from '../../components/ui/InfoCard'
import { TokenRow } from '../../components/ui/TokenRow'
import { useNarrowStage } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useSceneStart } from '../../lib/useSceneStart'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  borrowStory,
  HITS,
  labelStory,
  PACES,
  paces,
  projects,
  REFS,
  refs,
  roles,
  STEP,
  text,
  tool,
  toolVersions,
  updateVersions,
  type Pace,
  type Ref,
} from './content'

const COLOR = 'var(--line-3)'
const KEYS = ['code', 'build', 'tests', 'package', 'prod'] as const

/** The tool has its own small line above; its label hangs from one version and feeds the Tests station. */
const WIDE = {
  w: 880,
  h: 286,
  toolY: 46,
  toolXs: [300, 440, 580],
  toolName: 150,
  flagY: 78,
  y: 182,
  x0: 50,
  xs: [130, 290, 440, 600, 800],
  font: 15,
  scale: 0.7,
  leak: { d: 'M 460 196 L 528 264', box: { x: 528, y: 246, w: 160, h: 34 } },
  projectXs: [130, 290, 450, 610, 770],
}
const NARROW: typeof WIDE = {
  w: 540,
  h: 286,
  toolY: 46,
  toolXs: [190, 290, 390],
  toolName: 72,
  flagY: 78,
  y: 182,
  x0: 16,
  xs: [56, 170, 280, 390, 500],
  font: 14,
  scale: 0.55,
  leak: { d: 'M 298 196 L 366 264', box: { x: 366, y: 246, w: 140, h: 34 } },
  projectXs: [58, 164, 270, 376, 482],
}

interface SceneProps extends StageProps {
  compact: boolean
}

export function CompromisedToolStage(props: StageProps) {
  const compact = useNarrowStage()
  const key = `${props.stepIndex}/${props.replayToken}/${compact}`
  return props.stepIndex === STEP.challenge ? (
    <AlertScene key={key} {...props} compact={compact} />
  ) : (
    <ToolScene key={key} {...props} compact={compact} />
  )
}

/** Steps 1 to 4: which version of the tool the pipeline receives. */
function ToolScene({ lang, stepIndex, paused, inspected, onInspect, compact }: SceneProps) {
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const isBorrow = stepIndex === STEP.borrow
  const isLabel = stepIndex === STEP.label
  const isPrint = stepIndex === STEP.print
  const isUpdate = stepIndex === STEP.update

  const [moved, setMoved] = useState(false)
  const [ref, setRef] = useState<Ref | null>(null)
  const [pace, setPace] = useState<Pace | null>(null)

  const versions = isUpdate ? updateVersions : toolVersions
  const target = isLabel && moved ? 'trap' : isPrint && ref ? refs[ref].target : isUpdate && pace ? paces[pace].target : 'march'
  const targetIndex = versions.findIndex((v) => v.key === target)
  const isTrapped = !!versions[targetIndex].trapped
  const flagX = g.toolXs[targetIndex]
  const flag = isPrint && ref ? refs[ref].flag : isUpdate ? '' : 'v2'

  const dist = (x: number) => x - g.x0
  const end = dist(g.xs[4])
  const reached = useReached(motion, [0, ...g.xs.map(dist)])
  const leaking = isTrapped && reached >= 3

  const ride = async (delay = 800) => {
    motion.set(0)
    if (!(await motion.wait(delay))) return
    if (!(await motion.goTo(dist(g.xs[2])))) return
    if (!(await motion.wait(isBorrow || isLabel ? 1500 : 700))) return
    await motion.goTo(end, { complete: true })
  }

  useSceneStart(motion, paused, () => {
    if (isBorrow) ride()
    else motion.set(0)
  })

  const stateOf = (i: number): StationState => {
    if (i === 2 && leaking) return 'blocked'
    if (reached < i + 1) return 'idle'
    return inspected === KEYS[i] ? 'current' : 'reached'
  }
  const story = isBorrow ? borrowStory : labelStory
  const flagWidth = flag.length * 9 + 22
  const testsX = g.xs[2]
  const testsDone = reached >= 3

  return (
    <div className="pipeline-stage is-plain chain-stage">
      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={`${tool[lang]}. ${KEYS.map((k) => roles[k].name[lang]).join(', ')}`}
      >
        <g className="tool-line">
          <path className="side-track" d={`M ${g.toolXs[0]} ${g.toolY} H ${g.toolXs[2]}`} aria-hidden="true" />
          <text className="station-name" x={g.toolName} y={g.toolY + 5} textAnchor="middle" fontSize={g.font}>
            {tool[lang]}
          </text>
          {versions.map((v, i) => (
            <Station
              key={v.key}
              x={g.toolXs[i]}
              y={g.toolY}
              name={v.name[lang]}
              labelOffset={-70}
              fontSize={g.font - 1}
              color={COLOR}
              state={v.trapped ? (isBorrow ? 'idle' : 'blocked') : 'reached'}
              ariaLabel={`${tool[lang]}, ${v.name[lang]}`}
              onSelect={() => onInspect('tool')}
            />
          ))}
        </g>

        <path
          className={`tool-link${isTrapped ? ' is-bad' : ''}`}
          d={`M ${flagX} ${flag ? g.flagY + 24 : g.toolY + 20} L ${testsX} ${g.y - 34}`}
          aria-hidden="true"
        />
        {flag && (
          <g
            className={`tool-flag${isTrapped ? ' is-bad' : ''}`}
            style={{ transform: `translate(${flagX}px, ${g.flagY}px)` }}
            aria-hidden="true"
          >
            <path d="M 0 -16 V 0" stroke="var(--track-strong)" strokeWidth="2" />
            <rect x={-flagWidth / 2} y="0" width={flagWidth} height="24" rx="6" />
            <text x="0" y="17" textAnchor="middle" fontSize="14">
              {flag}
            </text>
          </g>
        )}

        <Leak shape={g.leak} label={text.server[lang]} active={leaking} />
        <Track d={`M ${g.x0} ${g.y} H ${g.xs[4]}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        {KEYS.map((k, i) => (
          <Station
            key={k}
            x={g.xs[i]}
            y={g.y}
            name={roles[k].name[lang]}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(i)}
            pressed={inspected === k}
            onSelect={() => onInspect(k)}
          />
        ))}
        <Train bindRef={motion.bindTrain} label="" color={COLOR} tone={leaking ? 'block' : 'line'} scale={g.scale} />
      </svg>

      {(isBorrow || (isLabel && moved)) && (
        <div className="card-panes" aria-live="polite">
          <InfoCard title={text.story[lang]}>
            <ol className="plain-steps is-story">
              {story.map(
                (l) =>
                  reached >= l.at && (
                    <li key={l.text.en} className={`is-${l.tone}`}>
                      {l.text[lang]}
                    </li>
                  ),
              )}
            </ol>
          </InfoCard>
        </div>
      )}

      {isLabel && !moved && (
        <div className="card-panes">
          <InfoCard title={text.attacker[lang]}>
            <p>{text.attackerText[lang]}</p>
            <button
              type="button"
              className="btn primary is-cta"
              onClick={() => {
                setMoved(true)
                ride(1300)
              }}
            >
              {text.moveLabel[lang]}
              <Icon name="right" size={16} />
            </button>
          </InfoCard>
        </div>
      )}

      {isPrint && (
        <>
          <TokenRow
            label={text.refLabel[lang]}
            options={REFS.map((r) => ({ value: r, label: refs[r].name[lang] }))}
            value={ref}
            onPick={(r) => {
              setRef(r)
              ride()
            }}
            cue={ref === null}
          />
          <div className="card-panes" aria-live="polite">
            <InfoCard
              key={ref}
              title={text.received[lang]}
              chip={
                ref && testsDone ? (
                  <span className={`chip chip-${isTrapped ? 'block' : 'pass'}`}>{(isTrapped ? text.trapped : text.healthy)[lang]}</span>
                ) : undefined
              }
            >
              {ref === null && <Ask>{text.askRef[lang]}</Ask>}
              {ref && (testsDone ? <p>{refs[ref].text[lang]}</p> : <p className="info-note">{text.running[lang]}</p>)}
            </InfoCard>
          </div>
        </>
      )}

      {isUpdate && (
        <>
          <TokenRow
            label={text.paceLabel[lang]}
            options={PACES.map((p) => ({ value: p, label: paces[p].name[lang] }))}
            value={pace}
            onPick={(p) => {
              setPace(p)
              ride()
            }}
            cue={pace === null}
          />
          <div className="card-panes" aria-live="polite">
            <InfoCard
              key={pace}
              title={text.result[lang]}
              chip={pace && testsDone ? <span className={`chip chip-${paces[pace].tone}`}>{paces[pace].status[lang]}</span> : undefined}
            >
              {pace === null && <Ask>{text.askPace[lang]}</Ask>}
              {pace && (testsDone ? <p>{paces[pace].text[lang]}</p> : <p className="info-note">{text.running[lang]}</p>)}
            </InfoCard>
          </div>
        </>
      )}
    </div>
  )
}

/** End challenge: the alert is out, find the projects whose keys may have leaked. */
function AlertScene({ lang, paused, onComplete, compact }: SceneProps) {
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const [found, setFound] = useState<string[]>([])
  const [last, setLast] = useState<string | null>(null)
  const y = 58
  const dist = (x: number) => x - g.x0
  const end = dist(g.projectXs[4])
  const reached = useReached(motion, g.projectXs.map(dist))
  const done = found.length === HITS
  const lastProject = projects.find((p) => p.key === last)

  useSceneStart(motion, paused, () => motion.set(0))

  const pick = (key: string) => {
    if (done) return
    setLast(key)
    const project = projects.find((p) => p.key === key)
    if (!project?.hit || found.includes(key)) return
    const next = [...found, key]
    setFound(next)
    if (next.length < HITS) return
    onComplete()
    ;(async () => {
      if (await motion.wait(600)) await motion.goTo(end, { complete: true })
    })()
  }

  return (
    <div className="pipeline-stage is-plain chain-stage is-tall">
      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} 128`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={projects.map((p) => p.name[lang]).join(', ')}
      >
        <Track d={`M ${g.x0} ${y} H ${g.projectXs[4]}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        {projects.map((p, i) => (
          <Station
            key={p.key}
            x={g.projectXs[i]}
            y={y}
            name={p.name[lang]}
            fontSize={g.font}
            color={COLOR}
            state={found.includes(p.key) ? 'blocked' : done && reached >= i ? 'reached' : 'idle'}
            target={!done && !found.includes(p.key)}
            onSelect={() => pick(p.key)}
          />
        ))}
        <Train bindRef={motion.bindTrain} label="" color={COLOR} scale={g.scale} />
      </svg>
      <div className="card-panes">
        <InfoCard title={text.alert[lang]} className="is-flagged" chip={<span className="chip chip-warn">{found.length} / {HITS}</span>}>
          <p>{text.alertText[lang]}</p>
          <div aria-live="polite">
            {done ? (
              <p className="verdict pass">{text.solved[lang]}</p>
            ) : (
              <>
                <Ask>{text.askProjects[lang]}</Ask>
                {lastProject && <p className={`verdict ${lastProject.hit ? 'pass' : 'block'}`}>{lastProject.explain[lang]}</p>}
              </>
            )}
          </div>
        </InfoCard>
        <div className="plan-rows">
          {projects.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`plan-row is-detailed${found.includes(p.key) ? ' is-flagged' : done ? '' : ' is-target'}`}
              onClick={() => pick(p.key)}
            >
              <span className="plan-row-name">{p.name[lang]}</span>
              <span className="plan-row-facts">
                <span>{p.uses[lang]}</span>
                <span>{p.run[lang]}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
