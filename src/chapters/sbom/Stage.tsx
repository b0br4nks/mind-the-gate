import { useState } from 'react'
import { Gate } from '../../components/metro/Gate'
import { Station } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Say, SceneFrame } from '../../components/ui/Scene'
import type { Lang } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { useSceneStart } from '../../lib/useSceneStart'
import { useTrackMotion, type TrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { alerts, apps, firstAlert, STEP, text, type Alert } from './content'

const COLOR = 'var(--line-4)'
const LAST = apps.length - 1

/** Four applications on a line, each with its label below. The team comes from the left, the attacker from the right. */
const geometry = (compact: boolean) => {
  const g = compact
    ? { w: 360, h: 178, y: 56, x0: 24, xs: [72, 154, 236, 318], scale: 0.6, font: 12, name: 33, card: { w: 77, top: 41, row: 15, pad: 6, font: 11.5 }, gate: { gap: 28, half: 8, rise: 46 } }
    : { w: 760, h: 264, y: 84, x0: 46, xs: [165, 325, 485, 645], scale: 0.85, font: 16, name: 42, card: { w: 142, top: 54, row: 23, pad: 9, font: 15 }, gate: { gap: 52, half: 18, rise: 70 } }
  const out = g.w + 40
  return {
    ...g,
    out,
    teamStops: g.xs.map((x) => x - g.x0),
    thiefStops: g.xs.map((x) => out - x),
    /** Where the attacker stops in front of a repaired application. */
    thiefHolds: g.xs.map((x) => out - x - g.gate.gap - g.gate.half - 38 * g.scale - 2),
  }
}
type Geometry = ReturnType<typeof geometry>

export function SbomStage(props: StageProps) {
  const compact = useNarrowStage()
  const key = `${props.stepIndex}/${props.replayToken}/${compact}`
  const g = geometry(compact)
  if (props.stepIndex === STEP.search) return <SearchScene key={key} {...props} g={g} />
  if (props.stepIndex === STEP.read) return <AlertScene key={key} {...props} g={g} alert={firstAlert} />
  return <ChallengeScene key={key} {...props} g={g} />
}

type SceneProps = StageProps & { g: Geometry }

/** What is known of an application: repaired, attacked, or opened for nothing. */
type Status = 'fixed' | 'hit' | 'nothing'

interface LabelLineProps {
  g: Geometry
  lang: Lang
  team: TrackMotion
  thief: TrackMotion
  alert: Alert
  status: (Status | undefined)[]
  /** Packages without a label, still to be opened. */
  isClosed?: (app: number) => boolean
  picked?: number[]
  onToggle?: (app: number) => void
  /** The repaired application in front of which the attacker is stopped. */
  gate?: number
}

function LabelLine({ g, lang, team, thief, alert, status, isClosed, picked = [], onToggle, gate }: LabelLineProps) {
  const { card } = g
  const height = card.row * 3 + card.pad * 2
  const top = g.y + card.top
  const thiefPath = `M ${g.out} ${g.y} H ${g.xs[0]}`
  return (
    <svg className="stage-svg scene-line" viewBox={`0 0 ${g.w} ${g.h}`} role="group" aria-label={text.lineLabel[lang]}>
      <path ref={thief.bindPath} d={thiefPath} fill="none" stroke="var(--track)" strokeWidth="10" aria-hidden="true" />
      <Track d={`M ${g.x0} ${g.y} H ${g.xs[LAST]}`} color={COLOR} bindPath={team.bindPath} bindFill={team.bindFill} />
      <path ref={thief.bindFill} d={thiefPath} fill="none" stroke="var(--block)" strokeWidth="10" style={{ opacity: 0 }} aria-hidden="true" />
      {gate !== undefined && <Gate x={g.xs[gate] + g.gate.gap} y={g.y} tone="block" half={g.gate.half} height={g.gate.rise} />}
      {apps.map((app, i) => {
        const x = g.xs[i]
        const name = app.name[lang]
        const state = status[i]
        const label = alert.labels[i]
        const isOpen = state !== undefined
        const isSealed = !isOpen && isClosed?.(i)
        const isMissing = !isOpen && !isSealed && label.isMissing
        const isPicked = picked.includes(i)
        const readable = isSealed || isMissing ? text.noLabel[lang] : label.items.map((item) => item[lang]).join(', ')
        const tag = state ? text.status[state] : isPicked ? text.picked : undefined
        return (
          <g
            key={app.key}
            className={`label-card${isPicked ? ' is-picked' : ''}${state ? ` is-${state}` : ''}${onToggle ? ' is-target' : ''}`}
            role={onToggle ? 'button' : 'group'}
            tabIndex={onToggle ? 0 : undefined}
            aria-label={`${name}. ${readable}`}
            aria-pressed={onToggle ? isPicked : undefined}
            onClick={() => onToggle?.(i)}
            onKeyDown={(e) => {
              if (onToggle && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault()
                onToggle(i)
              }
            }}
          >
            <rect className="label-hit" x={x - card.w / 2} y={g.y - 20} width={card.w} height={top + height - g.y + 20} />
            <Station x={x} y={g.y} name="" ariaLabel={name} color={COLOR} state={state === 'fixed' ? 'reached' : state === 'hit' ? 'blocked' : 'idle'} />
            <text className="station-name" x={x} y={g.y + g.name} textAnchor="middle" fontSize={g.font}>
              {name}
            </text>
            <rect
              className={`label-paper${isSealed ? ' is-sealed' : isMissing ? ' is-missing' : ''}`}
              x={x - card.w / 2 + 1}
              y={top}
              width={card.w - 2}
              height={height}
              rx="8"
            />
            {isSealed && <path className="label-tape" d={`M ${x} ${top} v ${height}`} strokeWidth={card.w / 8} />}
            {isMissing && (
              <text className="label-item" x={x} y={top + height / 2 - card.row * 0.15} textAnchor="middle" fontSize={card.font}>
                {text.noLabelLines[lang].split('|').map((line, n) => (
                  <tspan key={line} x={x} dy={n ? card.row : 0}>
                    {line}
                  </tspan>
                ))}
              </text>
            )}
            {!isSealed &&
              !isMissing &&
              label.items.map((item, n) => (
                <text
                  key={item.en}
                  className={`label-item${isOpen && n === label.bad ? ' is-bad' : ''}`}
                  x={x}
                  y={top + card.pad + card.row * (n + 0.72)}
                  textAnchor="middle"
                  fontSize={card.font}
                >
                  {item[lang]}
                </text>
              ))}
            {tag && (
              <text className="label-tag" x={x} y={top + height + card.row * 0.95} textAnchor="middle" fontSize={card.font}>
                {tag[lang]}
              </text>
            )}
          </g>
        )
      })}
      <Train bindRef={team.bindTrain} label={text.team[lang]} color={COLOR} scale={g.scale} />
      <Train bindRef={thief.bindTrain} label={text.thief[lang]} color={COLOR} tone="block" scale={g.scale} />
    </svg>
  )
}

/** Step 1: no labels, so the team opens every package; the attacker does not wait. */
function SearchScene({ lang, paused, g }: SceneProps) {
  const team = useTrackMotion()
  const thief = useTrackMotion()
  const [opened, setOpened] = useState(0)
  const [phase, setPhase] = useState<'ask' | 'search' | 'race' | 'end'>('ask')
  useSceneStart(team, paused, () => team.set(0))
  useSceneStart(thief, paused, () => thief.set(0))

  const search = async () => {
    setPhase('search')
    for (let i = 0; i < 2; i++) {
      if (!(await team.goTo(g.teamStops[i]))) return
      if (!(await team.wait(1500))) return
      setOpened(i + 1)
      if (!(await team.wait(1700))) return
    }
    setPhase('race')
    if (!(await thief.goTo(g.thiefStops[2], { duration: 2200 }))) return
    setPhase('end')
  }
  const status = apps.map((_, i): Status | undefined => {
    if (i === 2 && phase === 'end') return 'hit'
    if (i >= opened) return undefined
    return firstAlert.need.includes(i) ? 'fixed' : 'nothing'
  })
  const day = (n: number) => `${text.day[lang]} ${n}`
  return (
    <SceneFrame isTall>
      {phase === 'ask' && (
        <Say title={text.searchTitle[lang]} action={{ label: text.search[lang], onClick: search }}>
          {text.searchAsk[lang]}
        </Say>
      )}
      {phase === 'search' && <Say title={day(1 + opened * 3)}>{text.searching[opened][lang]}</Say>}
      {phase === 'race' && <Say title={day(8)}>{text.race[lang]}</Say>}
      {phase === 'end' && (
        <Say title={text.lateTitle[lang]} tone="block">
          {text.late[lang]}
        </Say>
      )}
      <LabelLine g={g} lang={lang} team={team} thief={thief} alert={firstAlert} status={status} isClosed={() => true} />
    </SceneFrame>
  )
}

type AlertSceneProps = SceneProps & {
  alert: Alert
  /** What comes after a solved alert, if anything. */
  next?: { label: string; onClick: () => void }
  onSolved?: () => void
}

/** Read the labels, click the applications concerned, send the team; then the attacker tries. */
function AlertScene({ lang, paused, g, alert, next, onSolved }: AlertSceneProps) {
  const team = useTrackMotion()
  const thief = useTrackMotion()
  const [picked, setPicked] = useState<number[]>([])
  const [status, setStatus] = useState<(Status | undefined)[]>([])
  const [phase, setPhase] = useState<'ask' | 'team' | 'thief' | 'missed' | 'extra' | 'done'>('ask')
  /** The application the result is about. */
  const [focus, setFocus] = useState(0)
  useSceneStart(team, paused, () => team.set(0))
  useSceneStart(thief, paused, () => thief.set(0))

  const canPick = phase === 'ask' || phase === 'missed' || phase === 'extra'
  const toggle = (app: number) => {
    setPicked(picked.includes(app) ? picked.filter((p) => p !== app) : [...picked, app])
    setStatus([])
    setPhase('ask')
    team.set(0)
    thief.set(0)
  }
  const send = async () => {
    setPhase('team')
    const round = [...picked].sort((a, b) => a - b)
    const result: (Status | undefined)[] = []
    for (const app of round) {
      if (!(await team.goTo(g.teamStops[app]))) return
      result[app] = alert.need.includes(app) ? 'fixed' : 'nothing'
      setStatus([...result])
      if (!(await team.wait(700))) return
    }
    const extra = round.find((app) => !alert.need.includes(app))
    if (extra !== undefined) {
      setFocus(extra)
      setPhase('extra')
      return
    }
    if (!(await team.goTo(0))) return
    setPhase('thief')
    const missed = alert.need.filter((app) => !round.includes(app)).at(-1)
    const target = missed ?? alert.need[alert.need.length - 1]
    setFocus(target)
    if (!(await thief.goTo(missed === undefined ? g.thiefHolds[target] : g.thiefStops[target], { duration: 1600 }))) return
    if (missed !== undefined) {
      result[missed] = 'hit'
      setStatus([...result])
      setPhase('missed')
      return
    }
    setPhase('done')
    onSolved?.()
  }

  const name = apps[focus].name[lang]
  const isMissing = alert.labels[focus].isMissing
  const say = {
    ask: { title: alert.title[lang], body: alert.ask[lang] },
    team: { title: text.teamTitle[lang], body: text.teamBody[lang] },
    thief: { title: text.thiefTitle[lang], body: text.thiefBody[lang] },
    missed: { title: `${text.missed[lang]} ${name}.`, body: (isMissing ? text.missedNoLabel : text.missedBody)[lang] },
    extra: { title: `${text.extra[lang]} ${name}.`, body: text.extraBody[lang] },
    done: { title: text.doneTitle[lang], body: alert.done[lang] },
  }[phase]
  return (
    <SceneFrame isTall>
      <Say
        title={say.title}
        tone={phase === 'done' ? 'pass' : phase === 'missed' || phase === 'extra' ? 'block' : undefined}
        isAsk={canPick}
        action={phase === 'ask' ? { label: text.send[lang], onClick: send, isDisabled: picked.length === 0 } : phase === 'done' ? next : undefined}
      >
        {say.body}
      </Say>
      <LabelLine
        g={g}
        lang={lang}
        team={team}
        thief={thief}
        alert={alert}
        status={status}
        picked={picked}
        onToggle={canPick ? toggle : undefined}
        gate={phase === 'done' ? focus : undefined}
      />
    </SceneFrame>
  )
}

/** Challenge: three alerts, one after the other, each with its own catch. */
function ChallengeScene({ onComplete, ...props }: SceneProps) {
  const [index, setIndex] = useState(0)
  const isLast = index === alerts.length - 1
  return (
    <AlertScene
      key={index}
      {...props}
      onComplete={onComplete}
      alert={alerts[index]}
      next={isLast ? undefined : { label: text.next[props.lang], onClick: () => setIndex(index + 1) }}
      onSolved={isLast ? onComplete : undefined}
    />
  )
}
