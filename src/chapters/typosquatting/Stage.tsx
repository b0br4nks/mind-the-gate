import { useState } from 'react'
import { Gate, type GateTone } from '../../components/metro/Gate'
import { Leak } from '../../components/metro/Leak'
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
  BARRIERS,
  barriers,
  CLUES,
  fakeName,
  orders,
  realName,
  roles,
  seenByTeam,
  sheet,
  STEP,
  story,
  text,
  whatArrived,
  type Barrier,
  type Route,
} from './content'

const COLOR = 'var(--line-3)'

/** The order leaves the project, then a switch sends it to the real component or to the fake one. */
const WIDE = {
  w: 880,
  h: 226,
  y: 108,
  up: 54,
  down: 162,
  x0: 50,
  project: 110,
  split: 180,
  store: 355,
  merge: 530,
  build: 630,
  prod: 810,
  gate: 264,
  half: 15,
  gateH: 46,
  font: 15,
  scale: 0.7,
  leak: { d: 'M 650 120 L 710 180', box: { x: 700, y: 180, w: 160, h: 34 } },
  stops: [140, 320, 500, 680],
  end: 815,
  stagger: 0,
}
const NARROW: typeof WIDE = {
  w: 540,
  h: 226,
  y: 108,
  up: 54,
  down: 162,
  x0: 16,
  project: 46,
  split: 78,
  store: 212,
  merge: 346,
  build: 404,
  prod: 506,
  gate: 152,
  half: 12,
  gateH: 40,
  font: 14,
  scale: 0.55,
  leak: { d: 'M 418 118 L 478 178', box: { x: 400, y: 180, w: 136, h: 34 } },
  stops: [80, 190, 300, 410],
  end: 506,
  stagger: 18,
}

interface SceneProps extends StageProps {
  compact: boolean
}

export function TyposquattingStage(props: StageProps) {
  const compact = useNarrowStage()
  const key = `${props.stepIndex}/${props.replayToken}/${compact}`
  return props.stepIndex === STEP.challenge ? (
    <OrdersScene key={key} {...props} compact={compact} />
  ) : (
    <SwitchScene key={key} {...props} compact={compact} />
  )
}

/** Steps 1 to 4: the switch between the two names. */
function SwitchScene({ lang, stepIndex, paused, inspected, onInspect, compact }: SceneProps) {
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const isTypo = stepIndex === STEP.typo
  const isInstall = stepIndex === STEP.install
  const isClues = stepIndex === STEP.clues
  const isDefend = stepIndex === STEP.defend

  const [route, setRoute] = useState<Route>(isTypo ? 'real' : 'fake')
  const [sent, setSent] = useState<Route[]>([])
  const [found, setFound] = useState<string[]>([])
  const [lastRow, setLastRow] = useState<string | null>(null)
  const [barrier, setBarrier] = useState<Barrier | null>(null)
  const [gate, setGate] = useState<GateTone>('idle')

  const bend = g.y - g.up
  const lineOf = (r: Route) => {
    const y = r === 'real' ? g.up : g.down
    return polyline([
      [g.x0, g.y],
      [g.split, g.y],
      [g.split + bend, y],
      [g.merge - bend, y],
      [g.merge, g.y],
      [g.prod, g.y],
    ])
  }
  const track = lineOf(route)
  const end = track.distTo(g.prod)
  const reached = useReached(motion, [0, track.distTo(g.store), track.distTo(g.build), end])

  // Both routes have the same length, so the distances hold when the route has just changed.
  const ride = async (delay = 250) => {
    motion.set(0)
    if (await motion.wait(delay)) await motion.goTo(end, { complete: true })
  }
  const rideToBuild = async () => {
    motion.set(0)
    if (!(await motion.wait(400))) return
    if (!(await motion.goTo(track.distTo(g.store)))) return
    if (!(await motion.wait(700))) return
    if (!(await motion.goTo(track.distTo(g.build)))) return
    if (!(await motion.wait(1600))) return
    await motion.goTo(end, { complete: true })
  }
  const rideToGate = async () => {
    motion.set(0)
    if (!(await motion.wait(250))) return
    if (await motion.goTo(track.distTo(g.gate - g.half) - 38 * g.scale - 4)) setGate('block')
  }

  useSceneStart(motion, paused, () => {
    if (isInstall || isDefend) rideToBuild()
    else motion.set(0)
  })

  const order = (r: Route) => {
    setRoute(r)
    if (!sent.includes(r)) setSent([...sent, r])
    ride()
  }
  const pickBarrier = (b: Barrier) => {
    setBarrier(b)
    setGate('idle')
    if (b === 'noscript') ride()
    else rideToGate()
  }
  const pickRow = (key: string) => {
    setLastRow(key)
    const row = sheet.find((r) => r.key === key)
    if (!row?.clue || found.includes(key)) return
    const next = [...found, key]
    setFound(next)
    if (next.length === CLUES) {
      setRoute('real')
      ride(700)
    }
  }

  const isFake = route === 'fake'
  const leaking = (isInstall || (isDefend && barrier === null)) && reached >= 2
  const started = isTypo ? sent.length > 0 : true

  const stateOf = (key: string, index: number): StationState => {
    if (key === 'fake' && isFake && reached >= 1) return 'blocked'
    if (key === 'fake' && isClues) return 'blocked'
    if (key === 'build' && leaking) return 'blocked'
    if ((key === 'real' && isFake) || (key === 'fake' && !isFake)) return 'idle'
    return started && reached >= index ? (inspected === key ? 'current' : 'reached') : 'idle'
  }
  const stations = [
    { key: 'project', x: g.project, y: g.y, i: 0, name: roles.project.name },
    { key: 'real', x: g.store, y: g.up, i: 1, name: realName },
    { key: 'fake', x: g.store, y: g.down, i: 1, name: fakeName },
    { key: 'build', x: g.build, y: g.y, i: 2, name: roles.build.name },
    { key: 'prod', x: g.prod, y: g.y, i: 3, name: roles.prod.name },
  ]
  const row = sheet.find((r) => r.key === lastRow)
  const cluesDone = found.length === CLUES
  const arrived = reached >= 3

  return (
    <div className={`pipeline-stage is-plain chain-stage${isClues ? ' is-tall' : ''}`}>
      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={stations.map((s) => s.name[lang]).join(', ')}
      >
        <path className="side-track" d={lineOf(isFake ? 'real' : 'fake').d} aria-hidden="true" />
        <Track d={track.d} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        <Leak shape={g.leak} label={text.server[lang]} active={leaking} />
        {stations.map((s) => (
          <Station
            key={s.key}
            x={s.x}
            y={s.y}
            name={s.name[lang]}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(s.key, s.i)}
            pressed={inspected === s.key}
            onSelect={() => onInspect(s.key)}
          />
        ))}
        {barrier && barrier !== 'noscript' && <Gate x={g.gate} y={g.down} tone={gate} half={g.half} height={g.gateH} />}
        <Train
          bindRef={motion.bindTrain}
          label=""
          color={COLOR}
          tone={isFake && reached >= 1 ? 'block' : 'line'}
          scale={g.scale}
        />
      </svg>

      {isTypo && (
        <>
          <TokenRow
            label={text.order[lang]}
            options={[
              { value: 'real', label: realName[lang] },
              { value: 'fake', label: fakeName[lang] },
            ]}
            value={sent.length ? route : null}
            onPick={order}
            cue={sent.length < 2}
          />
          <div className="card-panes" aria-live="polite">
            {sent.length === 0 ? (
              <InfoCard title={text.teamSees[lang]}>
                <Ask>{text.askOrder[lang]}</Ask>
              </InfoCard>
            ) : (
              <>
                <InfoCard title={text.teamSees[lang]}>
                  {arrived ? (
                    <ul className="plain-steps">
                      {seenByTeam.map((l) => (
                        <li key={l.en} className="is-ok">
                          {l[lang]}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="info-note">{text.onTheWay[lang]}</p>
                  )}
                </InfoCard>
                <InfoCard
                  title={text.really[lang]}
                  chip={
                    arrived ? (
                      <span className={`chip chip-${isFake ? 'block' : 'pass'}`}>{(isFake ? text.trapped : text.original)[lang]}</span>
                    ) : undefined
                  }
                >
                  {arrived ? <p>{whatArrived[route][lang]}</p> : <p className="info-note">{text.onTheWay[lang]}</p>}
                  {arrived && sent.length === 2 && <p className="info-note">{text.sameView[lang]}</p>}
                </InfoCard>
              </>
            )}
          </div>
        </>
      )}

      {isInstall && (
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

      {isClues && (
        <div className="card-panes">
          <InfoCard title={text.fakeSheet[lang]} chip={<span className={`chip chip-${cluesDone ? 'pass' : 'warn'}`}>{found.length} / {CLUES}</span>}>
            <div className="plan-rows">
              {sheet.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  className={`plan-row${found.includes(r.key) ? ' is-flagged' : cluesDone ? '' : ' is-target'}`}
                  aria-pressed={found.includes(r.key)}
                  onClick={() => pickRow(r.key)}
                >
                  <span className="plan-row-name">{r.label[lang]}</span>
                  <span>{r.fake[lang]}</span>
                </button>
              ))}
            </div>
          </InfoCard>
          <InfoCard title={text.realSheet[lang]}>
            <dl className="fact-list">
              {sheet.map((r) => (
                <div key={r.key} className="fact-pair">
                  <dt>{r.label[lang]}</dt>
                  <dd>{r.real[lang]}</dd>
                </div>
              ))}
            </dl>
            <div aria-live="polite">
              {!row && <Ask>{text.askClue[lang]}</Ask>}
              {row && !cluesDone && <p className={`verdict ${row.clue ? 'pass' : 'warn'}`}>{row.explain[lang]}</p>}
              {cluesDone && <p className="verdict pass">{text.cluesDone[lang]}</p>}
            </div>
          </InfoCard>
        </div>
      )}

      {isDefend && (
        <>
          <TokenRow
            label={text.barrier[lang]}
            options={BARRIERS.map((b) => ({ value: b, label: barriers[b].name[lang] }))}
            value={barrier}
            onPick={pickBarrier}
            cue={barrier === null}
          />
          <div className="card-panes" aria-live="polite">
            {barrier === null ? (
              <InfoCard title={text.noBarrier[lang]} chip={<span className="chip chip-block">{text.stolen[lang]}</span>}>
                <p>{text.noBarrierText[lang]}</p>
                <Ask>{text.askBarrier[lang]}</Ask>
              </InfoCard>
            ) : (
              <>
                <InfoCard
                  key={barrier}
                  title={text.result[lang]}
                  chip={<span className={`chip chip-${barriers[barrier].tone}`}>{barriers[barrier].status[lang]}</span>}
                >
                  <p>{barriers[barrier].what[lang]}</p>
                </InfoCard>
                <InfoCard key={`${barrier}-limit`} title={text.limit[lang]}>
                  <p>{barriers[barrier].limit[lang]}</p>
                </InfoCard>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

/** End challenge: three orders, one trapped component in each. */
function OrdersScene({ lang, paused, onComplete, compact }: SceneProps) {
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [solved, setSolved] = useState(false)
  const y = 62
  const order = orders[n]
  const right = picked !== null && !!order.items[picked].trap
  const dist = (x: number) => x - g.x0
  const reached = useReached(motion, [...g.stops, g.end].map(dist))

  useSceneStart(motion, paused, () => motion.set(0))

  const pick = (i: number) => {
    if (!right && !solved) setPicked(i)
  }
  const next = async () => {
    if (n + 1 < orders.length) {
      setN(n + 1)
      setPicked(null)
      return
    }
    setSolved(true)
    onComplete()
    await motion.goTo(dist(g.end), { complete: true })
  }

  let verdict: Verdict | null = null
  if (picked !== null) {
    const item = order.items[picked]
    verdict = right
      ? { ok: true, text: order.explain[lang] }
      : { ok: false, text: `${item.name[lang]}. ${text.fine[lang]} ${item.facts[lang]}.` }
  }

  return (
    <div className="pipeline-stage is-plain chain-stage">
      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${148}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={order.items.map((i) => i.name[lang]).join(', ')}
      >
        <Track d={`M ${g.x0} ${y} H ${g.end}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        {order.items.map((item, i) => (
          <Station
            key={`${n}-${i}`}
            x={g.stops[i]}
            y={y}
            name={item.name[lang]}
            labelOffset={i % 2 ? g.stagger : 0}
            fontSize={g.font}
            color={COLOR}
            state={solved ? (!item.trap && reached >= i ? 'reached' : 'idle') : right && picked === i ? 'blocked' : 'idle'}
            target={!solved && !right}
            onSelect={() => pick(i)}
          />
        ))}
        <Station x={g.end} y={y} name={roles.prod.name[lang]} fontSize={g.font} color={COLOR} state={solved && reached >= 4 ? 'reached' : 'idle'} />
        <Train bindRef={motion.bindTrain} label="" color={COLOR} scale={g.scale} />
      </svg>
      <Scenario
        title={`${text.orderN[lang]} ${n + 1} / ${orders.length}`}
        prompt={order.prompt[lang]}
        ask={text.askTrap[lang]}
        verdict={verdict}
        next={{ label: n + 1 < orders.length ? text.next[lang] : text.finish[lang], onClick: next }}
        solved={solved ? text.solved[lang] : null}
      >
        <div className="plan-rows is-two">
          {order.items.map((item, i) => (
            <button
              key={item.name.en}
              type="button"
              className={`plan-row${right && picked === i ? ' is-flagged' : right ? '' : ' is-target'}`}
              onClick={() => pick(i)}
            >
              <span className="plan-row-name">{item.name[lang]}</span>
              <span className="info-note">{item.facts[lang]}</span>
            </button>
          ))}
        </div>
      </Scenario>
    </div>
  )
}
