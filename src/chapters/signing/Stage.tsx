import { useState } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Station } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Say, SceneFrame } from '../../components/ui/Scene'
import type { Lang } from '../../i18n/strings'
import { useNarrowStage } from '../../lib/media'
import { polyline } from '../../lib/polyline'
import { useSceneStart } from '../../lib/useSceneStart'
import { useTrackMotion, type TrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import { deliveries, firstDelivery, sealNames, STEP, text, twinPacks, type Delivery, type SealKind } from './content'

const COLOR = 'var(--line-4)'

/**
 * Workshop, warehouse, then two branches with one package each, a gate and production.
 * Both branches have the same length, so distances do not depend on the choice.
 */
const geometry = (compact: boolean) => {
  const g = compact
    ? { w: 360, h: 200, y: 106, branches: [90, 122], shop: 31, depot: 93, split: 104, flat: [126, 274], merge: 288, gateX: 304, prod: 336, scale: 0.6, font: 11, name: 33, card: { w: 146, h: 62, tops: [2, 134], row: 16, pad: 8, font: 11.5, seal: 16 }, model: { y: 62, r: 16, label: 38 }, gate: { half: 9, rise: 44 } }
    : { w: 760, h: 292, y: 155, branches: [132, 178], shop: 70, depot: 200, split: 222, flat: [262, 505], merge: 545, gateX: 592, prod: 692, scale: 0.85, font: 16, name: 44, card: { w: 232, h: 88, tops: [4, 198], row: 24, pad: 16, font: 15, seal: 28 }, model: { y: 78, r: 28, label: 36 }, gate: { half: 20, rise: 70 } }
  const tracks = g.branches.map((by) =>
    polyline([
      [g.shop, g.y],
      [g.split, g.y],
      [g.flat[0], by],
      [g.flat[1], by],
      [g.merge, g.y],
      [g.prod, g.y],
    ]),
  )
  const { distTo } = tracks[0]
  const cardX = (g.flat[0] + g.flat[1]) / 2
  return {
    ...g,
    tracks,
    cardX,
    stops: {
      depot: distTo(g.depot),
      card: distTo(cardX),
      gate: distTo(g.gateX) - g.gate.half - 38 * g.scale - 2,
      prod: distTo(g.prod),
    },
  }
}
type Geometry = ReturnType<typeof geometry>

export function SigningStage(props: StageProps) {
  const compact = useNarrowStage()
  const key = `${props.stepIndex}/${props.replayToken}/${compact}`
  const g = geometry(compact)
  if (props.stepIndex === STEP.twins) return <TwinsScene key={key} {...props} g={g} />
  if (props.stepIndex === STEP.seal) return <DeliveryScene key={key} {...props} g={g} delivery={firstDelivery} />
  return <ChallengeScene key={key} {...props} g={g} />
}

type SceneProps = StageProps & { g: Geometry }

const star = (x: number, y: number, points: number, outer: number, inner: number) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const angle = (Math.PI * i) / points - Math.PI / 2
    const r = i % 2 ? inner : outer
    return `${(x + r * Math.cos(angle)).toFixed(1)},${(y + r * Math.sin(angle)).toFixed(1)}`
  }).join(' ')

/** The workshop's seal is a five-pointed star; the imitation has six. */
function Seal({ x, y, r, kind }: { x: number; y: number; r: number; kind: SealKind }) {
  if (kind === 'none') return <circle className="seal-empty" cx={x} cy={y} r={r * 0.9} />
  return (
    <g className="seal">
      <polygon className="seal-wax" points={star(x, y, 14, r, r * 0.88)} />
      <circle className="seal-ring" cx={x} cy={y} r={r * 0.72} strokeWidth={r * 0.07} />
      <polygon className="seal-star" points={kind === 'fake' ? star(x, y, 6, r * 0.56, r * 0.32) : star(x, y, 5, r * 0.58, r * 0.24)} />
      {kind === 'broken' && (
        <path
          className="seal-crack"
          d={`M ${x - r * 0.3} ${y - r * 1.1} l ${r * 0.42} ${r * 0.62} l ${-r * 0.4} ${r * 0.42} l ${r * 0.5} ${r * 0.44} l ${-r * 0.28} ${r * 0.8}`}
          strokeWidth={r * 0.24}
        />
      )}
    </g>
  )
}

type Phase = 'ask' | 'ride' | 'bad' | 'good'

interface FreightLineProps {
  g: Geometry
  lang: Lang
  motion: TrackMotion
  delivery: Pick<Delivery, 'packs' | 'good'>
  phase: Phase
  picked?: number
  isLoaded: boolean
  onPick?: (pack: number) => void
  /** Left out on the first step, where nothing is checked. */
  gate?: GateTone
}

function FreightLine({ g, lang, motion, delivery, phase, picked, isLoaded, onPick, gate }: FreightLineProps) {
  const { card } = g
  const isOver = phase === 'bad' || phase === 'good'
  const isTrapped = phase === 'bad' && !gate
  const isInstalled = phase === 'good' || isTrapped
  const left = g.cardX - card.w / 2
  return (
    <svg className="stage-svg scene-line" viewBox={`0 0 ${g.w} ${g.h}`} role="group" aria-label={text.lineLabel[lang]}>
      {g.tracks.map((track) => (
        <path key={track.d} d={track.d} fill="none" stroke="var(--track)" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" />
      ))}
      <Track d={g.tracks[picked ?? 0].d} color={isTrapped ? 'var(--block)' : COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
      {gate && <Gate x={g.gateX} y={g.y} tone={gate} half={g.gate.half} height={g.gate.rise} />}
      {[
        { x: g.shop, name: text.shop, state: 'reached' as const },
        { x: g.depot, name: text.depot, state: 'reached' as const },
        { x: g.prod, name: text.prod, state: isTrapped ? ('blocked' as const) : isInstalled ? ('reached' as const) : ('idle' as const) },
      ].map((s) => (
        <g key={s.x}>
          <Station x={s.x} y={g.y} name="" ariaLabel={s.name[lang]} color={COLOR} state={s.state} />
          <text className="station-name" x={s.x} y={g.y + g.name} textAnchor="middle" fontSize={g.font}>
            {s.name[lang]}
          </text>
        </g>
      ))}
      {isInstalled && (
        <text className={`place-tag is-${isTrapped ? 'block' : 'pass'}`} x={g.prod} y={g.y + g.name + card.row} textAnchor="middle" fontSize={card.font}>
          {(isTrapped ? text.trapped : text.healthy)[lang]}
        </text>
      )}
      {gate && (
        <g role="img" aria-label={text.model[lang]}>
          <text className="label-item" x={g.shop} y={g.model.label} textAnchor="middle" fontSize={card.font}>
            {text.model[lang]}
          </text>
          <Seal x={g.shop} y={g.model.y} r={g.model.r} kind="true" />
        </g>
      )}
      {delivery.packs.map((pack, i) => {
        const top = card.tops[i]
        const isPicked = picked === i
        // On the first step, the owner of each package is only revealed once it is opened.
        const note = gate ? pack.origin : isOver ? (i === delivery.good ? text.fromShop : text.fromThief) : undefined
        const tone = isPicked && isOver ? (phase === 'good' ? ' is-fixed' : ' is-hit') : isPicked ? ' is-picked' : ''
        const line = (n: number) => top + card.h / 2 + card.row * (n - (note ? 1 : 0.5)) + card.font * 0.35
        return (
          <g
            key={i}
            className={`label-card pack-card${tone}${isPicked && isLoaded ? ' is-loaded' : ''}${onPick ? ' is-target' : ''}`}
            role={onPick ? 'button' : 'group'}
            tabIndex={onPick ? 0 : undefined}
            aria-label={[text.packs[i][lang], text.version[lang], pack.seal && sealNames[pack.seal][lang], note?.[lang]].filter(Boolean).join('. ')}
            onClick={() => onPick?.(i)}
            onKeyDown={(e) => {
              if (onPick && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault()
                onPick(i)
              }
            }}
          >
            <rect className="label-paper" x={left} y={top} width={card.w} height={card.h} rx="9" />
            <text className="pack-name" x={left + card.pad} y={line(0)} fontSize={card.font + 1}>
              {text.packs[i][lang]}
            </text>
            <text className="label-item" x={left + card.pad} y={line(1)} fontSize={card.font}>
              {text.version[lang]}
            </text>
            {note && (
              <text className={`label-item pack-note${gate ? '' : i === delivery.good ? ' is-pass' : ' is-block'}`} x={left + card.pad} y={line(2)} fontSize={card.font}>
                {note[lang]}
              </text>
            )}
            {pack.seal && <Seal x={left + card.w - card.pad - card.seal} y={top + card.h / 2} r={card.seal} kind={pack.seal} />}
          </g>
        )
      })}
      <Train bindRef={motion.bindTrain} label="" color={COLOR} tone={isTrapped ? 'block' : 'line'} scale={g.scale} />
    </svg>
  )
}

/** Loads the chosen package; `isLoaded` fades its card while it travels. */
async function load(motion: TrackMotion, g: Geometry, onLoaded: () => void) {
  motion.set(g.stops.depot)
  if (!(await motion.goTo(g.stops.card))) return false
  if (!(await motion.wait(450))) return false
  onLoaded()
  return true
}

/** Step 1: two identical packages and no way to tell them apart. */
function TwinsScene({ lang, paused, g }: SceneProps) {
  const motion = useTrackMotion()
  const [good, setGood] = useState(() => (Math.random() < 0.5 ? 0 : 1))
  const [picked, setPicked] = useState<number>()
  const [isLoaded, setIsLoaded] = useState(false)
  const [phase, setPhase] = useState<Phase>('ask')
  useSceneStart(motion, paused, () => motion.set(g.stops.depot))

  const pick = async (pack: number) => {
    setPicked(pack)
    setPhase('ride')
    if (!(await load(motion, g, () => setIsLoaded(true)))) return
    if (await motion.goTo(g.stops.prod, { complete: true })) setPhase(pack === good ? 'good' : 'bad')
  }
  const restart = () => {
    motion.set(g.stops.depot)
    setGood(Math.random() < 0.5 ? 0 : 1)
    setPicked(undefined)
    setIsLoaded(false)
    setPhase('ask')
  }
  const say = text.twins[phase]
  const isOver = phase === 'bad' || phase === 'good'
  return (
    <SceneFrame isTall>
      <Say
        title={say.title[lang]}
        tone={phase === 'good' ? 'pass' : phase === 'bad' ? 'block' : undefined}
        isAsk={phase === 'ask'}
        action={isOver ? { label: text.again[lang], onClick: restart } : undefined}
      >
        {say.body[lang]}
      </Say>
      <FreightLine
        g={g}
        lang={lang}
        motion={motion}
        delivery={{ packs: twinPacks, good }}
        phase={phase}
        picked={picked}
        isLoaded={isLoaded}
        onPick={phase === 'ask' ? pick : undefined}
      />
    </SceneFrame>
  )
}

type DeliverySceneProps = SceneProps & {
  delivery: Delivery
  /** What comes after the right package, if anything. */
  next?: { label: string; onClick: () => void }
  onSolved?: () => void
}

/** Compare both packages with the real seal and pick one; the gate checks it before production. */
function DeliveryScene({ lang, paused, g, delivery, next, onSolved }: DeliverySceneProps) {
  const motion = useTrackMotion()
  const [picked, setPicked] = useState<number>()
  const [isLoaded, setIsLoaded] = useState(false)
  const [phase, setPhase] = useState<Phase>('ask')
  const [gate, setGate] = useState<GateTone>('idle')
  useSceneStart(motion, paused, () => motion.set(g.stops.depot))

  const pick = async (pack: number) => {
    setPicked(pack)
    setIsLoaded(false)
    setGate('idle')
    setPhase('ride')
    if (!(await load(motion, g, () => setIsLoaded(true)))) return
    if (!(await motion.goTo(g.stops.gate))) return
    if (!(await motion.wait(500))) return
    if (pack !== delivery.good) {
      setGate('block')
      setPhase('bad')
      return
    }
    setGate('pass')
    if (!(await motion.goTo(g.stops.prod, { complete: true }))) return
    setPhase('good')
    onSolved?.()
  }
  const say = {
    ask: { title: delivery.title, body: delivery.ask },
    ride: text.ride,
    bad: { title: text.stopped, body: delivery.wrong },
    good: { title: text.passed, body: delivery.done },
  }[phase]
  return (
    <SceneFrame isTall>
      <Say
        title={say.title[lang]}
        tone={phase === 'good' ? 'pass' : phase === 'bad' ? 'block' : undefined}
        isAsk={phase === 'ask' || phase === 'bad'}
        action={phase === 'good' ? next : undefined}
      >
        {say.body[lang]}
      </Say>
      <FreightLine
        g={g}
        lang={lang}
        motion={motion}
        delivery={delivery}
        phase={phase}
        picked={picked}
        isLoaded={isLoaded}
        onPick={phase === 'ask' || phase === 'bad' ? pick : undefined}
        gate={gate}
      />
    </SceneFrame>
  )
}

/** Challenge: three deliveries, one after the other. */
function ChallengeScene({ onComplete, ...props }: SceneProps) {
  const [index, setIndex] = useState(0)
  const isLast = index === deliveries.length - 1
  return (
    <DeliveryScene
      key={index}
      {...props}
      onComplete={onComplete}
      delivery={deliveries[index]}
      next={isLast ? undefined : { label: text.next[props.lang], onClick: () => setIndex(index + 1) }}
      onSolved={isLast ? onComplete : undefined}
    />
  )
}
