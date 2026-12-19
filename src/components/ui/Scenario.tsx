import type { ReactNode } from 'react'
import { Ask } from './Ask'
import { Icon } from './Icon'

export interface Verdict {
  ok: boolean
  text: string
}

interface ScenarioProps {
  title: string
  counter?: string
  prompt: string
  /** The gesture expected now. Hidden once the case is solved. */
  ask: string
  verdict: Verdict | null
  next?: { label: string; onClick: () => void }
  /** Set when the whole challenge is solved: replaces the rest. */
  solved: string | null
  /** Facts to read before answering. */
  children?: ReactNode
  /** Answer buttons, when the answer is not given on the diagram. */
  actions?: ReactNode
}

/** The panel of an end challenge: one case at a time, answered on the diagram. */
export function Scenario({ title, counter, prompt, ask, verdict, next, solved, children, actions }: ScenarioProps) {
  return (
    <div className="console challenge">
      <div className="challenge-body">
        {solved ? (
          <p className="verdict pass">
            <Icon name="check" /> {solved}
          </p>
        ) : (
          <>
            <div className="place-row">
              <span className="console-title">{title}</span>
              {counter && <span className="chip chip-line">{counter}</span>}
            </div>
            <p className="challenge-prompt">{prompt}</p>
            {children}
            {!verdict?.ok && <Ask>{ask}</Ask>}
            {!verdict?.ok && actions}
            {verdict && (
              <p className={`verdict ${verdict.ok ? 'pass' : 'block'}`} aria-live="polite">
                {verdict.text}
              </p>
            )}
            {verdict?.ok && next && (
              <button type="button" className="btn primary is-cta" onClick={next.onClick}>
                {next.label}
                <Icon name="right" size={16} />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
