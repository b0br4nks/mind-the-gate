import { useState } from 'react'
import { Station, type StationState } from '../../components/metro/Station'
import { Track } from '../../components/metro/Track'
import { Train } from '../../components/metro/Train'
import { Ask } from '../../components/ui/Ask'
import { InfoCard } from '../../components/ui/InfoCard'
import { Scenario, type Verdict } from '../../components/ui/Scenario'
import { TokenRow } from '../../components/ui/TokenRow'
import { useNarrowStage } from '../../lib/media'
import { polyline } from '../../lib/polyline'
import { useReached } from '../../lib/useReached'
import { useSceneStart } from '../../lib/useSceneStart'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  BIDS,
  bids,
  cases,
  component,
  DEFENSES,
  defenses,
  INTERNAL_VERSION,
  LEAKS,
  roles,
  STEP,
  story,
  text,
  TRACES,
  traces,
  type Bid,
  type Defense,
  type Source,
  type TraceKey,
} from './content'

const COLOR = 'var(--line-3)'

/** Two warehouses, each on its own track, joining before the build machine. */
const WIDE = {
  w: 880,
  h: 220,
  y: 106,
  up: 54,
  down: 158,
  store: 130,
  board: { x: 222, w: 150, h: 34 },
  merge: 500,
  build: 600,
  prod: 800,
  font: 15,
  scale: 0.7,
}
const NARROW: typeof WIDE = {
  w: 540,
  h: 220,
  y: 106,
  up: 54,
  down: 158,
  store: 76,
  board: { x: 142, w: 140, h: 32 },
  merge: 346,
  build: 400,
  prod: 504,
  font: 14,
  scale: 0.55,
}

const SOURCES: Source[] = ['internal', 'public']

export function DependencyConfusionStage(props: StageProps) {
  const compact = useNarrowStage()
  return <Scene key={`${props.stepIndex}/${props.replayToken}/${compact}`} {...props} compact={compact} />
}

function Scene({ lang, stepIndex, paused, inspected, onInspect, onComplete, compact }: StageProps & { compact: boolean }) {
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const isTwo = stepIndex === STEP.two
  const isHighest = stepIndex === STEP.highest
  const isLeak = stepIndex === STEP.leak
  const isDefend = stepIndex === STEP.defend
  const isChallenge = stepIndex === STEP.challenge

  const [source, setSource] = useState<Source>(isDefend ? 'public' : 'internal')
  const [moving, setMoving] = useState(isTwo || isDefend)
  const [bid, setBid] = useState<Bid | null>(null)
  const [opened, setOpened] = useState<TraceKey[]>([])
  const [defense, setDefense] = useState<Defense | null>(null)
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<Source | null>(null)
  const [solved, setSolved] = useState(false)

  const bend = g.y - g.up
  const lineOf = (s: Source) => {
    const y = s === 'internal' ? g.up : g.down
    return polyline([
      [g.store, y],
      [g.merge - bend, y],
      [g.merge, g.y],
      [g.prod, g.y],
    ])
  }
  const track = lineOf(source)
  const end = track.distTo(g.prod)
  const reached = useReached(motion, [0, track.distTo(g.build), end])

  // Both tracks have the same length, so the distance holds when the source has just changed.
  const ride = async (from: Source, delay = 500) => {
    setSource(from)
    setMoving(true)
    motion.set(0)
    if (await motion.wait(delay)) await motion.goTo(end, { complete: true })
  }

  useSceneStart(motion, paused, () => {
    if (isTwo) ride('internal', 1400)
    else if (isDefend) ride('public')
    else motion.set(0)
  })

  const found = opened.filter((k) => traces[k].leaks).length
  const leaked = isLeak && found === LEAKS
  const lastTrace = opened.length ? opened[opened.length - 1] : null

  const pickBid = (b: Bid) => {
    setBid(b)
    ride(bids[b].winner)
  }
  const openTrace = (k: TraceKey) => {
    const next = [...opened.filter((x) => x !== k), k]
    setOpened(next)
    if (!leaked && next.filter((x) => traces[x].leaks).length === LEAKS) ride('public', 1200)
  }
  const pickDefense = (d: Defense) => {
    setDefense(d)
    ride('internal')
  }

  const current = cases[n]
  const right = isChallenge && picked === current.answer
  const pickStation = (key: string) => {
    if (!isChallenge) onInspect(key)
    if (!isChallenge || solved || right || (key !== 'internal' && key !== 'public')) return
    setPicked(key)
    if (key === current.answer) ride(key, 200)
  }
  const nextCase = () => {
    if (n + 1 < cases.length) {
      setN(n + 1)
      setPicked(null)
      setMoving(false)
      motion.set(0)
    } else {
      setSolved(true)
      onComplete()
    }
  }

  // ---- What each warehouse offers ----
  const offer: Record<Source, string> = { internal: `v${INTERNAL_VERSION}`, public: text.none[lang] }
  if (isHighest && bid) offer.public = `v${bid}`
  if (isLeak && leaked) offer.public = 'v99.0'
  if (isDefend) offer.public = defense === 'reserve' ? text.reserved[lang] : 'v99.0'
  if (isChallenge) {
    offer.internal = current.internal[lang]
    offer.public = current.public
  }

  const isBad = source === 'public' && moving
  const stateOf = (key: string): StationState => {
    if (key === 'internal' || key === 'public') {
      if (isChallenge && picked === key && !right) return 'blocked'
      if (moving && source === key) return key === 'public' ? 'blocked' : 'reached'
      return 'idle'
    }
    const at = key === 'build' ? 1 : 2
    if (!moving || reached < at) return 'idle'
    if (isBad) return 'blocked'
    return inspected === key ? 'current' : 'reached'
  }
  const stations = [
    { key: 'internal', x: g.store, y: g.up },
    { key: 'public', x: g.store, y: g.down },
    { key: 'build', x: g.build, y: g.y },
    { key: 'prod', x: g.prod, y: g.y },
  ]
  const arrived = moving && reached >= 2
  const deliveryChip = arrived ? (
    <span className={`chip chip-${isBad ? 'block' : 'pass'}`}>{text.from[source][lang]}</span>
  ) : undefined

  let verdict: Verdict | null = null
  if (isChallenge && picked) verdict = { ok: right, text: (right ? current.explain : text.wrong[picked])[lang] }

  return (
    <div className="pipeline-stage is-plain chain-stage">
      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={stations.map((s) => roles[s.key].name[lang]).join(', ')}
      >
        <path className="side-track" d={lineOf(source === 'internal' ? 'public' : 'internal').d} aria-hidden="true" />
        <Track d={track.d} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        {SOURCES.map((s) => {
          const y = (s === 'internal' ? g.up : g.down) + 18
          const chosen = moving && source === s
          return (
            <g key={s} className={`offer-board${chosen ? ' is-chosen' : ''}${s === 'public' ? ' is-bad' : ''}`}>
              <rect x={g.board.x} y={y} width={g.board.w} height={g.board.h} rx="8" />
              <text x={g.board.x + g.board.w / 2} y={y + g.board.h / 2 + 5} textAnchor="middle" fontSize={g.font}>
                {offer[s]}
              </text>
            </g>
          )
        })}
        {stations.map((s) => (
          <Station
            key={s.key}
            x={s.x}
            y={s.y}
            name={roles[s.key].name[lang]}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(s.key)}
            pressed={inspected === s.key}
            target={isChallenge && !solved && !right && (s.key === 'internal' || s.key === 'public')}
            onSelect={() => pickStation(s.key)}
          />
        ))}
        <g style={{ opacity: moving ? 1 : 0 }}>
          <Train bindRef={motion.bindTrain} label="" color={COLOR} tone={isBad ? 'block' : 'line'} scale={g.scale} />
        </g>
      </svg>

      {isTwo && (
        <div className="card-panes" aria-live="polite">
          <InfoCard title={text.asking[lang]} chip={<span className="chip">{component[lang]}</span>}>
            <ol className="plain-steps is-story">
              {story.map(
                (l) =>
                  reached >= l.at && (
                    <li key={l.text.en} className="is-ok">
                      {l.text[lang]}
                    </li>
                  ),
              )}
            </ol>
          </InfoCard>
        </div>
      )}

      {isHighest && (
        <>
          <TokenRow
            label={text.bidLabel[lang]}
            options={BIDS.map((b) => ({ value: b, label: `v${b}` }))}
            value={bid}
            onPick={pickBid}
            cue={bid === null}
          />
          <div className="card-panes" aria-live="polite">
            <InfoCard key={bid} title={text.delivery[lang]} chip={deliveryChip}>
              {bid === null && <Ask>{text.askBid[lang]}</Ask>}
              {bid !== null && (arrived ? <p>{bids[bid].text[lang]}</p> : <p className="info-note">{text.onTheWay[lang]}</p>)}
            </InfoCard>
          </div>
        </>
      )}

      {isLeak && (
        <>
          <TokenRow
            label={text.traceLabel[lang]}
            options={TRACES.map((k) => ({ value: k, label: traces[k].name[lang] }))}
            value={lastTrace}
            onPick={openTrace}
            cue={!leaked}
          />
          <div className="card-panes" aria-live="polite">
            {lastTrace ? (
              <InfoCard
                key={lastTrace}
                title={traces[lastTrace].name[lang]}
                chip={
                  <span className={`chip${traces[lastTrace].leaks ? ' chip-block' : ''}`}>
                    {(traces[lastTrace].leaks ? text.nameFound : text.noName)[lang]}
                  </span>
                }
              >
                <p>{traces[lastTrace].excerpt[lang]}</p>
                <p className="info-note">{traces[lastTrace].explain[lang]}</p>
              </InfoCard>
            ) : (
              <InfoCard title={text.traceLabel[lang]}>
                <Ask>{text.askTrace[lang]}</Ask>
              </InfoCard>
            )}
            <InfoCard title={text.progress[lang]} chip={<span className="chip">{found} / {LEAKS}</span>}>
              <ol className="plain-steps">
                {text.plan[lang].split('|').map((p, i) => {
                  const done = i === 0 ? found > 0 : i === 1 ? leaked : leaked && reached >= 1
                  return (
                    <li key={p} className={done ? 'is-fail' : undefined}>
                      {p}
                    </li>
                  )
                })}
              </ol>
              {leaked && arrived && <p className="info-note is-block">{text.planDone[lang]}</p>}
            </InfoCard>
          </div>
        </>
      )}

      {isDefend && (
        <>
          <TokenRow
            label={text.defenseLabel[lang]}
            options={DEFENSES.map((d) => ({ value: d, label: defenses[d].name[lang] }))}
            value={defense}
            onPick={pickDefense}
            cue={defense === null}
          />
          <div className="card-panes" aria-live="polite">
            {defense === null ? (
              <InfoCard title={text.noDefense[lang]} chip={deliveryChip}>
                <p>{text.noDefenseText[lang]}</p>
                <Ask>{text.askDefense[lang]}</Ask>
              </InfoCard>
            ) : (
              <>
                <InfoCard key={defense} title={defenses[defense].name[lang]} chip={deliveryChip}>
                  <p>{defenses[defense].what[lang]}</p>
                </InfoCard>
                <InfoCard key={`${defense}-limit`} title={text.limit[lang]}>
                  <p>{defenses[defense].limit[lang]}</p>
                </InfoCard>
              </>
            )}
          </div>
        </>
      )}

      {isChallenge && (
        <Scenario
          title={`${text.case[lang]} ${n + 1} / ${cases.length}`}
          prompt={current.company[lang]}
          ask={text.askSource[lang]}
          verdict={verdict}
          next={{ label: (n + 1 < cases.length ? text.next : text.finish)[lang], onClick: nextCase }}
          solved={solved ? text.solved[lang] : null}
        >
          <dl className="fact-list">
            <dt>{text.rule[lang]}</dt>
            <dd>{current.rule[lang]}</dd>
          </dl>
        </Scenario>
      )}
    </div>
  )
}
