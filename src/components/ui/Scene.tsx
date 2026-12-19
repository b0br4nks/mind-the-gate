import type { ReactNode } from 'react'
import { Cue } from './Ask'

export interface SayProps {
  title: string
  children: ReactNode
  tone?: 'pass' | 'block'
  /** The learner has to act: shows the pinging dot. */
  isAsk?: boolean
  action?: { label: string; onClick: () => void; isDisabled?: boolean }
  /** Other controls, shown in the same place as the action. */
  controls?: ReactNode
}

/** The only instruction of the scene, right above the line: what happens, then what to do. */
export function Say({ title, children, tone, isAsk = false, action, controls }: SayProps) {
  return (
    <div className={`say${tone ? ` is-${tone}` : ''}`}>
      <div aria-live="polite">
        <p className="say-title">{title}</p>
        <p className="say-text">
          {isAsk && <Cue />}
          <span>{children}</span>
        </p>
      </div>
      {controls}
      {action && (
        <button type="button" className="btn primary is-cta" disabled={action.isDisabled} onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}

/** One message and one line, centered. `isTall` gives the stage more room on phones. */
export function SceneFrame({ children, isTall = false }: { children: ReactNode; isTall?: boolean }) {
  return (
    <div className={`pipeline-stage is-plain scene-stage${isTall ? ' is-tall' : ''}`}>
      <div className="scene-board">{children}</div>
    </div>
  )
}
