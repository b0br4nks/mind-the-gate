import { useState } from 'react'
import { Gate } from '../../components/metro/Gate'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Say, SceneFrame } from '../../components/ui/Scene'
import type { Lang } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { useReached } from '../../lib/useReached'
import { useSceneStart } from '../../lib/useSceneStart'
import { useTrackMotion, type TrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { places, robots, STEP, text } from './content'

const COLOR = 'var(--line-4)'

/**
 * The line is everything a badge can reach. Gate slot k stands just before place k,
 * so a robot working at place n needs the gate at slot n + 1.
 */
const geometry = (compact: boolean) => {
  const g = compact
    ? { w: 360, h: 160, y: 80, x0: 27, xs: [98, 176, 254, 326], gap: 34, half: 12, rise: 52, scale: 0.68, font: 12 }
    : { w: 760, h: 200, y: 108, x0: 60, xs: [215, 375, 535, 695], gap: 82, half: 24, rise: 72, scale: 0.85, font: 16 }
  const gates = g.xs.map((x) => x - g.gap)
  return {
    ...g,
    compact,
    gates,
    /** Distances along the track: the places, then where a train stops in front of each gate. */
    stops: g.xs.map((x) => x - g.x0),
    holds: gates.map((x) => Math.max(0, x - g.half - 38 * g.scale - 1 - g.x0)),
  }
}
type Geometry = ReturnType<typeof geometry>

export function LeastPrivilegeStage(props: StageProps) {
  const compact = useNarrowStage()
  const Scene = props.stepIndex === STEP.steal ? StealScene : props.stepIndex === STEP.limit ? LimitScene : NightScene
  return <Scene key={`${props.stepIndex}/${props.replayToken}/${compact}`} {...props} g={geometry(compact)} />
}

type SceneProps = StageProps & { g: Geometry }
type Rider = 'robot' | 'thief'

/** The robot goes to its place of work, or stays stuck in front of the gate. */
async function rideRobot(motion: TrackMotion, g: Geometry, place: number, slot: number) {
  motion.set(0)
  if (!(await motion.wait(350))) return false
  if (place < 0) return motion.wait(500)
  return motion.goTo(slot <= place ? g.holds[slot] : g.stops[place])
}

/** The thief calls at every place the badge opens, until a gate or the end of the line. */
async function rideThief(motion: TrackMotion, g: Geometry, slot: number) {
  motion.set(0)
  if (!(await motion.wait(500))) return false
  for (let i = 0; i < Math.min(slot, g.stops.length); i++) {
    if (!(await motion.goTo(g.stops[i], { complete: i === g.stops.length - 1 }))) return false
    if (!(await motion.wait(350))) return false
  }
  return slot >= g.stops.length || motion.goTo(g.holds[slot])
}

interface BadgeLineProps {
  g: Geometry
  motion: TrackMotion
  lang: Lang
  rider: Rider
  /** The gate already placed, if any. */
  gate?: number
  isHit?: boolean
  /** Offers the dashed gates to choose from, except the one that just failed. */
  onPick?: (slot: number) => void
  /** The place where the robot works, when the scene gives it away. */
  work?: number
  isWorkDone?: boolean
}

function BadgeLine({ g, motion, lang, rider, gate, isHit = false, onPick, work = -1, isWorkDone = false }: BadgeLineProps) {
  const reached = useReached(motion, g.stops)
  const isThief = rider === 'thief'
  const stateOf = (i: number): StationState => (reached < i ? 'idle' : isThief ? 'blocked' : 'reached')
  const top = g.y - g.rise
  return (
    <svg className="stage-svg scene-line" viewBox={`0 0 ${g.w} ${g.h}`} role="group" aria-label={text.lineLabel[lang]}>
      <Track
        d={`M ${g.x0} ${g.y} H ${g.xs[3]}`}
        color={isThief ? 'var(--block)' : COLOR}
        bindPath={motion.bindPath}
        bindFill={motion.bindFill}
      />
      {gate !== undefined && gate < g.gates.length && (
        <Gate x={g.gates[gate]} y={g.y} tone={isHit ? 'block' : 'idle'} half={g.half} height={g.rise} />
      )}
      {places.map((p, i) => {
        const name = p.name[lang]
        const isLoot = isThief && reached >= i
        const isWork = !isLoot && work === i
        return (
          <g key={p.key}>
            <Station x={g.xs[i]} y={g.y} name="" ariaLabel={name.replace('|', ' ')} color={COLOR} state={stateOf(i)} />
            <text className="station-name" x={g.xs[i]} y={g.y + (g.compact ? 36 : 44)} textAnchor="middle" fontSize={g.font}>
              {(g.compact ? name.split('|') : [name.replace('|', ' ')]).map((line, n) => (
                <tspan key={line} x={g.xs[i]} dy={n ? 14 : 0}>
                  {line}
                </tspan>
              ))}
            </text>
            {(isLoot || isWork) && (
              <text
                className={`place-tag${isLoot ? ' is-block' : isWorkDone ? ' is-pass' : ''}`}
                x={g.xs[i]}
                y={g.y + 70}
                textAnchor="middle"
                fontSize={g.compact ? 11.5 : 15}
              >
                {(isLoot ? p.loot : isWorkDone ? text.workDone : text.work)[lang]}
              </text>
            )}
          </g>
        )
      })}
      {onPick &&
        g.gates.map((x, slot) => slot !== gate && (
          <g
            key={slot}
            className="gate-slot"
            role="button"
            tabIndex={0}
            aria-label={`${text.gateBefore[lang]} ${places[slot].name[lang].replace('|', ' ')}`}
            onClick={() => onPick(slot)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPick(slot)
              }
            }}
          >
            <rect className="gate-slot-hit" x={x - g.half - 8} y={top - 24} width={g.half * 2 + 16} height={g.rise + 44} rx="8" />
            <path className="gate-slot-outline" d={`M ${x - g.half} ${g.y + 8} V ${top} H ${x + g.half} V ${g.y + 8}`} />
          </g>
        ))}
      <Train bindRef={motion.bindTrain} label={text[rider][lang]} color={COLOR} tone={isThief ? 'block' : 'line'} scale={g.scale} />
    </svg>
  )
}

/** Step 1: one button, and the thief crosses the whole line. */
function StealScene({ lang, paused, g }: SceneProps) {
  const motion = useTrackMotion()
  const [phase, setPhase] = useState<'robot' | 'thief' | 'end'>('robot')
  useSceneStart(motion, paused, () => rideRobot(motion, g, 0, g.gates.length))
  const steal = async () => {
    setPhase('thief')
    if (await rideThief(motion, g, g.gates.length)) setPhase('end')
  }
  return (
    <SceneFrame>
      {phase === 'robot' && (
        <Say title={text.stealTitle[lang]} action={{ label: text.steal[lang], onClick: steal }}>
          {text.stealAsk[lang]}
        </Say>
      )}
      {phase === 'thief' && <Say title={text.thiefTitle[lang]}>{text.thiefRides[lang]}</Say>}
      {phase === 'end' && (
        <Say title={text.stolenTitle[lang]} tone="block">
          {text.stolen[lang]}
        </Say>
      )}
      <BadgeLine g={g} motion={motion} lang={lang} rider={phase === 'robot' ? 'robot' : 'thief'} work={0} />
    </SceneFrame>
  )
}

/** Step 2: place one gate, then watch the robot and the thief ride with the same badge. */
function LimitScene({ lang, paused, g }: SceneProps) {
  const motion = useTrackMotion()
  const [slot, setSlot] = useState<number>()
  const [phase, setPhase] = useState<'ask' | 'robot' | 'thief' | 'early' | 'late' | 'done'>('ask')
  useSceneStart(motion, paused, () => motion.set(0))

  const pick = async (next: number) => {
    setSlot(next)
    setPhase('robot')
    if (!(await rideRobot(motion, g, 0, next))) return
    if (next === 0) {
      setPhase('early')
      return
    }
    if (!(await motion.wait(900))) return
    setPhase('thief')
    if (await rideThief(motion, g, next)) setPhase(next === 1 ? 'done' : 'late')
  }

  const isThief = phase === 'thief' || phase === 'late' || phase === 'done'
  const canPick = phase === 'ask' || phase === 'early' || phase === 'late'
  const tone = phase === 'done' ? 'pass' : phase === 'early' || phase === 'late' ? 'block' : undefined
  return (
    <SceneFrame>
      <Say title={text.limit[phase].title[lang]} tone={tone} isAsk={canPick}>
        {text.limit[phase].body[lang]}
      </Say>
      <BadgeLine
        g={g}
        motion={motion}
        lang={lang}
        rider={isThief ? 'thief' : 'robot'}
        gate={slot}
        isHit={phase === 'early' || phase === 'late' || phase === 'done'}
        onPick={canPick ? pick : undefined}
        work={0}
        isWorkDone={isThief}
      />
    </SceneFrame>
  )
}

type NightPhase = 'ask' | 'robot' | 'ready' | 'early' | 'night' | 'late' | 'done'

/** Challenge: one gate for each of three robots, then the thief tries the three badges. */
function NightScene({ lang, paused, onComplete, g }: SceneProps) {
  const motion = useTrackMotion()
  const [slots, setSlots] = useState<(number | undefined)[]>(() => robots.map(() => undefined))
  const [current, setCurrent] = useState(0)
  const [phase, setPhase] = useState<NightPhase>('ask')
  useSceneStart(motion, paused, () => motion.set(0))

  const robot = robots[current]
  const isReady = slots.every((s) => s !== undefined)

  const pick = async (slot: number) => {
    setSlots(slots.map((s, i) => (i === current ? slot : s)))
    setPhase('robot')
    if (await rideRobot(motion, g, robot.place, slot)) setPhase(slot <= robot.place ? 'early' : 'ready')
  }
  const next = () => {
    motion.set(0)
    setCurrent(current + 1)
    setPhase('ask')
  }
  const night = async () => {
    setPhase('night')
    for (const [i, r] of robots.entries()) {
      const slot = slots[i] ?? g.gates.length
      setCurrent(i)
      if (!(await rideThief(motion, g, slot))) return
      if (slot > r.place + 1) {
        setPhase('late')
        return
      }
      if (!(await motion.wait(900))) return
    }
    setPhase('done')
    onComplete()
  }

  const isThief = phase === 'night' || phase === 'late' || phase === 'done'
  const canPick = phase === 'ask' || phase === 'early' || phase === 'late'
  const name = robot.name[lang]
  const titles: Record<NightPhase, string> = {
    ask: `${name} (${current + 1} / ${robots.length})`,
    robot: name,
    ready: name,
    early: text.limit.early.title[lang],
    night: robot.trial[lang],
    late: text.limit.late.title[lang],
    done: text.nightDone.title[lang],
  }
  const bodies: Record<NightPhase, string> = {
    ask: `${robot.job[lang]} ${text.placeGate[lang]}`,
    robot: robot.job[lang],
    ready: robot.after[lang],
    early: `${robot.job[lang]} ${text.tryAgain[lang]}`,
    night: text.thiefRides[lang],
    late: `${robot.late[lang]} ${text.tryAgain[lang]}`,
    done: text.nightDone.body[lang],
  }
  return (
    <SceneFrame>
      <Say
        title={titles[phase]}
        tone={phase === 'done' ? 'pass' : phase === 'early' || phase === 'late' ? 'block' : undefined}
        isAsk={canPick}
        action={
          phase === 'ready'
            ? isReady
              ? { label: text.launch[lang], onClick: night }
              : { label: text.next[lang], onClick: next }
            : undefined
        }
      >
        {bodies[phase]}
      </Say>
      <BadgeLine
        g={g}
        motion={motion}
        lang={lang}
        rider={isThief ? 'thief' : 'robot'}
        gate={slots[current]}
        isHit={phase === 'early' || phase === 'late' || phase === 'done'}
        onPick={canPick ? pick : undefined}
        work={phase === 'ready' || isThief ? robot.place : undefined}
        isWorkDone
      />
    </SceneFrame>
  )
}
