import { useState } from 'react'
import { Gate } from '../../components/metro/Gate'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Say, SceneFrame } from '../../components/ui/Scene'
import type { Lang } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { useSceneStart } from '../../lib/useSceneStart'
import { useTrackMotion, type TrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { SETTINGS, settings, severities, sites, STEP, text, week, type Setting, type Site, type Version } from './content'

const COLOR = 'var(--line-4)'

/** One short track per version, all going through the same tall gate. */
const geometry = (compact: boolean, count: number) => {
  const g = compact
    ? { w: 360, textX: 4, x0: 134, gateX: 246, prodX: 338, top: 50, row: count > 3 ? 32 : 44, rise: 23, bottom: 16, scale: 0.5, half: 10, stop: 8, name: 11.5, sub: 10.5, width: 7 }
    : { w: 760, textX: 22, x0: 250, gateX: 505, prodX: 700, top: 66, row: count > 3 ? 44 : 60, rise: 32, bottom: 24, scale: 0.66, half: 20, stop: 11, name: 15.5, sub: 13.5, width: 9 }
  const ys = Array.from({ length: count }, (_, i) => g.top + i * g.row)
  const last = ys[count - 1]
  return {
    ...g,
    ys,
    last,
    h: last + g.bottom,
    hold: g.gateX - g.half - 38 * g.scale - 3 - g.x0,
    end: g.prodX - g.x0,
  }
}
type Geometry = ReturnType<typeof geometry>

type SceneProps = StageProps & { compact: boolean }

export function PolicyGateStage(props: StageProps) {
  const compact = useNarrowStage()
  const key = `${props.stepIndex}/${props.replayToken}/${compact}`
  if (props.stepIndex === STEP.strict) return <StrictScene key={key} {...props} compact={compact} />
  if (props.stepIndex === STEP.tune) return <TuneScene key={key} {...props} compact={compact} site={week} />
  return <ChallengeScene key={key} {...props} compact={compact} />
}

const isStopped = (version: Version, setting: Setting) => version.severity >= settings[setting].from

/** Where each version stands once the trains have stopped. */
type Outcome = 'stopped' | 'waiting' | 'passed' | 'danger'

/** `need` is the lowest severity that really hurts this site. */
const outcomeOf = (version: Version, setting: Setting, need: number): Outcome => {
  const hurts = version.severity >= need
  if (isStopped(version, setting)) return hurts ? 'stopped' : 'waiting'
  return hurts ? 'danger' : 'passed'
}

interface LaneProps {
  g: Geometry
  y: number
  lang: Lang
  motion: TrackMotion
  paused: boolean
  version: Version
  outcome?: Outcome
}

function Lane({ g, y, lang, motion, paused, version, outcome }: LaneProps) {
  useSceneStart(motion, paused, () => motion.set(0))
  const isDanger = outcome === 'danger'
  const color = isDanger ? 'var(--block)' : COLOR
  return (
    <g>
      <text className="station-name" x={g.textX} y={y - g.name * 0.35} fontSize={g.name}>
        {version.name[lang]}
      </text>
      <text className="lane-sub" x={g.textX} y={y + g.sub * 0.9} fontSize={g.sub}>
        {severities[version.severity][lang]}
        {outcome && <tspan className={`is-${outcome}`}>{`, ${text.outcomes[outcome][lang]}`}</tspan>}
      </text>
      <Track d={`M ${g.x0} ${y} H ${g.prodX}`} color={color} bindPath={motion.bindPath} bindFill={motion.bindFill} width={g.width} />
      <circle
        className="lane-stop"
        cx={g.prodX}
        cy={y}
        r={g.stop}
        strokeWidth={g.stop * 0.4}
        style={{ stroke: isDanger ? 'var(--block)' : outcome === 'passed' ? COLOR : 'var(--track)' }}
      />
      <Train bindRef={motion.bindTrain} label="" color={COLOR} tone={isDanger || outcome === 'stopped' ? 'block' : 'line'} scale={g.scale} />
    </g>
  )
}

interface GateYardProps {
  g: Geometry
  lang: Lang
  motions: TrackMotion[]
  paused: boolean
  versions: Version[]
  setting?: Setting
  isOff?: boolean
  outcomes?: Outcome[]
}

function GateYard({ g, lang, motions, paused, versions, setting, isOff = false, outcomes }: GateYardProps) {
  const height = g.last - g.top + g.rise
  const isHolding = outcomes?.some((o) => o === 'stopped' || o === 'waiting')
  const label = isOff ? text.off : setting ? settings[setting].gate : text.gate
  return (
    <svg className="stage-svg scene-line" viewBox={`0 0 ${g.w} ${g.h}`} role="group" aria-label={text.lineLabel[lang]}>
      {versions.map((v, i) => (
        <Lane key={v.name.en} g={g} y={g.ys[i]} lang={lang} motion={motions[i]} paused={paused} version={v} outcome={outcomes?.[i]} />
      ))}
      <g className={isOff ? 'gate-off' : undefined}>
        <Gate x={g.gateX} y={g.last} tone={isHolding && !isOff ? 'block' : 'idle'} half={g.half} height={height} />
      </g>
      <text className={`yard-label${isOff ? ' is-off' : ''}`} x={g.gateX} y={g.last - height - 12} textAnchor="middle" fontSize={g.sub + 0.5}>
        {label[lang]}
      </text>
      <text className="station-name" x={g.prodX} y={g.last - height - 12} textAnchor="middle" fontSize={g.name}>
        {text.prod[lang]}
      </text>
    </svg>
  )
}

/** All trains leave one just after the other. Resolves true when every one of them has stopped. */
async function rideAll(motions: TrackMotion[], g: Geometry, versions: Version[], setting: Setting) {
  const done = await Promise.all(
    versions.map(async (version, i) => {
      motions[i].set(0)
      if (!(await motions[i].wait(150 + i * 160))) return false
      return isStopped(version, setting) ? motions[i].goTo(g.hold, { duration: 800 }) : motions[i].goTo(g.end, { duration: 1500, complete: true })
    }),
  )
  return done.every(Boolean)
}

/** Five trains at most: hooks cannot be called in a loop. */
function useMotions(): TrackMotion[] {
  const a = useTrackMotion()
  const b = useTrackMotion()
  const c = useTrackMotion()
  const d = useTrackMotion()
  const e = useTrackMotion()
  return [a, b, c, d, e]
}

/** Step 1: a gate that stops everything ends up unplugged, and the dangerous version goes through. */
function StrictScene({ lang, paused, compact }: SceneProps) {
  const motions = useMotions()
  const { versions } = week
  const g = geometry(compact, versions.length)
  const [phase, setPhase] = useState<'ask' | 'ride' | 'held' | 'release' | 'end'>('ask')

  const ride = async () => {
    setPhase('ride')
    if (await rideAll(motions, g, versions, 'all')) setPhase('held')
  }
  const unplug = async () => {
    setPhase('release')
    const done = await Promise.all(
      versions.map(async (_, i) => (await motions[i].wait(200 + i * 160)) && motions[i].goTo(g.end, { duration: 1100, complete: true })),
    )
    if (done.every(Boolean)) setPhase('end')
  }
  const isOff = phase === 'release' || phase === 'end'
  const outcomes = phase === 'held' || phase === 'end' ? versions.map((v) => outcomeOf(v, isOff ? 'none' : 'all', week.need)) : undefined
  const say = text.strict[phase]
  return (
    <SceneFrame isTall>
      <Say
        title={say.title[lang]}
        tone={phase === 'end' ? 'block' : undefined}
        action={
          phase === 'ask' ? { label: text.ride[lang], onClick: ride } : phase === 'held' ? { label: text.unplug[lang], onClick: unplug } : undefined
        }
      >
        {say.body[lang]}
      </Say>
      <GateYard g={g} lang={lang} motions={motions} paused={paused} versions={versions} setting="all" isOff={isOff} outcomes={outcomes} />
    </SceneFrame>
  )
}

type TuneSceneProps = SceneProps & {
  site: Site
  /** What comes after the right setting, if anything. */
  next?: { label: string; onClick: () => void }
  onSolved?: () => void
}

/** Turn the dial: the same trains leave again at once, and sort themselves out at the gate. */
function TuneScene({ lang, paused, compact, site, next, onSolved }: TuneSceneProps) {
  const motions = useMotions()
  const { versions } = site
  const g = geometry(compact, versions.length)
  const [setting, setSetting] = useState<Setting>()
  const [phase, setPhase] = useState<'ask' | 'ride' | 'over'>('ask')

  const turn = async (choice: Setting) => {
    if (phase === 'ride') return
    setSetting(choice)
    setPhase('ride')
    if (!(await rideAll(motions, g, versions, choice))) return
    setPhase('over')
    if (settings[choice].from === site.need) onSolved?.()
  }

  const gap = phase === 'over' && setting ? settings[setting].from - site.need : undefined
  const verdict = gap === undefined ? undefined : gap < 0 ? 'strict' : gap > 0 ? 'loose' : 'right'
  const isRight = verdict === 'right'
  return (
    <SceneFrame isTall>
      <Say
        title={(verdict ? text.verdicts[verdict] : site.title)[lang]}
        tone={verdict && (isRight ? 'pass' : 'block')}
        isAsk={phase !== 'ride' && !isRight}
        action={isRight ? next : undefined}
        controls={
          isRight && next ? undefined : (
            <div className="token-row dial" role="group" aria-label={text.dial[lang]}>
              {SETTINGS.map((s) => (
                <button key={s} type="button" className="btn token" aria-pressed={setting === s} onClick={() => turn(s)}>
                  {settings[s].name[lang]}
                </button>
              ))}
            </div>
          )
        }
      >
        {((verdict && site[verdict]) ?? site.ask)[lang]}
      </Say>
      <GateYard
        g={g}
        lang={lang}
        motions={motions}
        paused={paused}
        versions={versions}
        setting={setting}
        outcomes={phase === 'over' && setting ? versions.map((v) => outcomeOf(v, setting, site.need)) : undefined}
      />
    </SceneFrame>
  )
}

/** Challenge: the same three versions on three sites that do not risk the same thing. */
function ChallengeScene({ onComplete, ...props }: SceneProps) {
  const [index, setIndex] = useState(0)
  const isLast = index === sites.length - 1
  return (
    <TuneScene
      key={index}
      {...props}
      onComplete={onComplete}
      site={sites[index]}
      next={isLast ? undefined : { label: text.next[props.lang], onClick: () => setIndex(index + 1) }}
      onSolved={isLast ? onComplete : undefined}
    />
  )
}
