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
import { useReached } from '../../lib/useReached'
import { useSceneStart } from '../../lib/useSceneStart'
import { useTrackMotion } from '../../lib/useTrackMotion'
import type { StageProps } from '../types'
import {
  CHANGES,
  changes,
  DEFENSES,
  defenses,
  proposals,
  proposeStory,
  realStory,
  roles,
  STEP,
  text,
  type Change,
  type Defense,
} from './content'

const COLOR = 'var(--line-3)'

/** Proposal, checks (with the keys on a branch), human review, production. */
const WIDE = {
  w: 880,
  h: 224,
  y: 86,
  x0: 50,
  xs: { proposal: 130, checks: 380, prod: 800 },
  vault: { x: 516, y: 172 },
  approval: 256,
  review: 600,
  half: 16,
  gateH: 52,
  font: 15,
  scale: 0.7,
  leak: { d: 'M 538 172 H 636', box: { x: 640, y: 155, w: 160, h: 34 } },
}
const NARROW: typeof WIDE = {
  w: 540,
  h: 224,
  y: 86,
  x0: 16,
  xs: { proposal: 60, checks: 232, prod: 502 },
  vault: { x: 346, y: 172 },
  approval: 146,
  review: 376,
  half: 13,
  gateH: 46,
  font: 14,
  scale: 0.55,
  leak: { d: 'M 366 172 H 398', box: { x: 402, y: 155, w: 132, h: 34 } },
}

export function PoisonedPipelineStage(props: StageProps) {
  const compact = useNarrowStage()
  return <Scene key={`${props.stepIndex}/${props.replayToken}/${compact}`} {...props} compact={compact} />
}

function Scene({ lang, stepIndex, paused, inspected, onInspect, onComplete, compact }: StageProps & { compact: boolean }) {
  const g = compact ? NARROW : WIDE
  const motion = useTrackMotion()
  const isPropose = stepIndex === STEP.propose
  const isPoison = stepIndex === STEP.poison
  const isReal = stepIndex === STEP.real
  const isDefend = stepIndex === STEP.defend
  const isChallenge = stepIndex === STEP.challenge

  const [change, setChange] = useState<Change | null>(null)
  const [defense, setDefense] = useState<Defense | null>(null)
  const [review, setReview] = useState<GateTone>('idle')
  const [approval, setApproval] = useState<GateTone>('idle')
  const [n, setN] = useState(0)
  const [opened, setOpened] = useState<boolean | null>(null)
  const [solved, setSolved] = useState(false)

  const dist = (x: number) => x - g.x0
  const before = (gateX: number) => dist(gateX) - g.half - 38 * g.scale - 4
  const start = dist(g.xs.proposal)
  const checks = dist(g.xs.checks)
  const reviewStop = before(g.review)
  const end = dist(g.xs.prod)
  const reached = useReached(motion, [start, checks, reviewStop, end])

  /** From the proposal through the checks, then the reviewer's decision. */
  const ride = async (accepted: boolean, pauseAtChecks = 1100) => {
    setReview('idle')
    motion.set(start)
    if (!(await motion.wait(500))) return
    if (!(await motion.goTo(checks))) return
    if (!(await motion.wait(pauseAtChecks))) return
    if (!(await motion.goTo(reviewStop))) return
    // In the real case, the trapped releases never went through the review.
    if (isReal) {
      await motion.goTo(end, { complete: true })
      return
    }
    if (!(await motion.wait(600))) return
    if (!accepted) {
      setReview('block')
      return
    }
    setReview('pass')
    if (await motion.wait(300)) await motion.goTo(end, { complete: true })
  }
  const stopAtApproval = async () => {
    setReview('idle')
    motion.set(start)
    if (!(await motion.wait(400))) return
    if (await motion.goTo(before(g.approval))) setApproval('block')
  }

  useSceneStart(motion, paused, () => {
    if (isPropose) ride(true, 1600)
    else if (isReal) ride(true, 1800)
    else if (isDefend) ride(false)
    else motion.set(start)
  })

  const pickChange = (c: Change) => {
    setChange(c)
    ride(!changes[c].leaks)
  }
  const pickDefense = (d: Defense) => {
    setDefense(d)
    setApproval('idle')
    if (d === 'human') stopAtApproval()
    else ride(false)
  }

  // ---- Challenge: the learner opens or keeps the gate shut ----
  const proposal = proposals[n]
  const right = opened !== null && opened === proposal.safe
  const decide = (open: boolean) => {
    setOpened(open)
    setApproval(open ? 'pass' : 'block')
    motion.set(start)
    if (open) ride(proposal.safe)
    else {
      setReview('idle')
      motion.goTo(before(g.approval), { duration: 500 })
    }
  }
  const nextProposal = () => {
    if (n + 1 < proposals.length) {
      setN(n + 1)
      setOpened(null)
      setApproval('idle')
      setReview('idle')
      motion.set(start)
    } else {
      setSolved(true)
      onComplete()
    }
  }

  const hasTrap =
    (isPoison && !!change && changes[change].leaks) || isReal || isDefend || (isChallenge && opened === true && !proposal.safe)
  const keysAway = isDefend && defense === 'nokeys'
  const leaking = hasTrap && !isReal && !keysAway && defense !== 'human' && reached >= 1
  const isRed = hasTrap && reached >= 1 && !keysAway
  const showApproval = isChallenge || defense === 'human'

  const stateOf = (key: 'proposal' | 'checks' | 'prod', i: number): StationState => {
    if (reached < i) return 'idle'
    if (isRed && i > 0) return 'blocked'
    return inspected === key ? 'current' : 'reached'
  }
  const story = isPropose ? proposeStory : realStory
  const gateLabel = (x: number, label: string) => (
    <text className="dast-gate-label" x={x} y={g.y - g.gateH - 14} textAnchor="middle" aria-hidden="true">
      {label}
    </text>
  )

  let verdict: Verdict | null = null
  if (opened !== null) verdict = { ok: right, text: (right ? proposal.explain : proposal.wrong)[lang] }

  return (
    <div className="pipeline-stage is-plain chain-stage">
      <svg
        className="stage-svg"
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={[roles.proposal.name, roles.checks.name, text.review, roles.prod.name].map((x) => x[lang]).join(', ')}
      >
        {!keysAway && (
          <path
            className="branch-line"
            d={`M ${g.xs.checks} ${g.y} L ${g.vault.x} ${g.vault.y}`}
            aria-hidden="true"
          />
        )}
        <Track d={`M ${g.x0} ${g.y} H ${g.xs.prod}`} color={COLOR} bindPath={motion.bindPath} bindFill={motion.bindFill} />
        <rect x={g.x0 - 9} y={g.y - 9} width="18" height="18" rx="4" fill="var(--text)" aria-hidden="true" />
        <Leak shape={g.leak} label={text.server[lang]} active={leaking} />
        {showApproval && (
          <>
            <Gate x={g.approval} y={g.y} tone={approval} half={g.half} height={g.gateH} />
            {gateLabel(g.approval, text.approval[lang])}
          </>
        )}
        <Gate x={g.review} y={g.y} tone={review} half={g.half} height={g.gateH} />
        {gateLabel(g.review, text.review[lang])}
        {(['proposal', 'checks', 'prod'] as const).map((k, i) => (
          <Station
            key={k}
            x={g.xs[k]}
            y={g.y}
            name={roles[k].name[lang]}
            fontSize={g.font}
            color={COLOR}
            state={stateOf(k, i === 2 ? 3 : i)}
            pressed={inspected === k}
            onSelect={() => onInspect(k)}
          />
        ))}
        <Station
          x={g.vault.x}
          y={g.vault.y}
          name={roles.vault.name[lang]}
          fontSize={g.font}
          color={COLOR}
          state={leaking ? 'blocked' : keysAway ? 'idle' : 'reached'}
          pressed={inspected === 'vault'}
          onSelect={() => onInspect('vault')}
        />
        <Train bindRef={motion.bindTrain} label="" color={COLOR} tone={isRed ? 'block' : 'line'} scale={g.scale} />
      </svg>

      {(isPropose || isReal) && (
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

      {isPoison && (
        <>
          <TokenRow
            label={text.changeLabel[lang]}
            options={CHANGES.map((c) => ({ value: c, label: changes[c].name[lang] }))}
            value={change}
            onPick={pickChange}
            cue={change === null}
          />
          <div className="card-panes" aria-live="polite">
            {change === null ? (
              <InfoCard title={text.changeLabel[lang]}>
                <Ask>{text.askChange[lang]}</Ask>
              </InfoCard>
            ) : (
              <>
                <InfoCard
                  key={change}
                  title={text.during[lang]}
                  chip={
                    reached >= 1 ? (
                      <span className={`chip chip-${changes[change].leaks ? 'block' : 'pass'}`}>{changes[change].status[lang]}</span>
                    ) : undefined
                  }
                >
                  {reached >= 1 ? <p>{changes[change].text[lang]}</p> : <p className="info-note">{text.running[lang]}</p>}
                </InfoCard>
                <InfoCard key={`${change}-review`} title={text.atReview[lang]}>
                  {review !== 'idle' ? <p>{changes[change].review[lang]}</p> : <p className="info-note">{text.waiting[lang]}</p>}
                </InfoCard>
              </>
            )}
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
              <InfoCard title={text.noDefense[lang]} chip={<span className="chip chip-block">{text.stolen[lang]}</span>}>
                <p>{text.noDefenseText[lang]}</p>
                <Ask>{text.askDefense[lang]}</Ask>
              </InfoCard>
            ) : (
              <>
                <InfoCard key={defense} title={defenses[defense].name[lang]}>
                  <p>{defenses[defense].what[lang]}</p>
                </InfoCard>
                <InfoCard key={`${defense}-traps`} title={text.traps[lang]}>
                  <dl className="fact-list">
                    {(['recipe', 'test'] as const).map((trap) => (
                      <div key={trap} className="fact-pair">
                        <dt>{(trap === 'recipe' ? text.trapRecipe : text.trapTest)[lang]}</dt>
                        <dd className={defenses[defense][trap].stopped ? 'is-pass' : 'is-block'}>{defenses[defense][trap].text[lang]}</dd>
                      </div>
                    ))}
                  </dl>
                </InfoCard>
              </>
            )}
          </div>
        </>
      )}

      {isChallenge && (
        <Scenario
          title={`${text.proposalN[lang]} ${n + 1} / ${proposals.length}`}
          prompt={proposal.says[lang]}
          ask={text.askGate[lang]}
          verdict={verdict}
          next={{ label: (n + 1 < proposals.length ? text.next : text.finish)[lang], onClick: nextProposal }}
          solved={solved ? text.solved[lang] : null}
          actions={
            <div className="choice-row">
              <button type="button" className={`btn is-cta${opened === true ? ' is-wrong' : ''}`} onClick={() => decide(true)}>
                {text.open[lang]}
              </button>
              <button type="button" className={`btn is-cta${opened === false ? ' is-wrong' : ''}`} onClick={() => decide(false)}>
                {text.hold[lang]}
              </button>
            </div>
          }
        >
          <dl className="fact-list">
            <dt>{text.who[lang]}</dt>
            <dd>{proposal.who[lang]}</dd>
            <dt>{text.touches[lang]}</dt>
            <dd>{proposal.touches[lang]}</dd>
          </dl>
        </Scenario>
      )}
    </div>
  )
}
