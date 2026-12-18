import type { ReactNode } from 'react'
import { Icon } from './Icon'

/** "Your turn" marker: a dot in the line color that pings while the scene waits for the learner. */
export function Cue({ active = true }: { active?: boolean }) {
  return <span className={`cue${active ? ' is-active' : ''}`} aria-hidden="true" />
}

interface AskProps {
  children: ReactNode
  /** False once the gesture is done: the cue stops and a check replaces it. */
  active?: boolean
  done?: boolean
  /** Numbers one gesture of a task that takes several. */
  step?: number
  className?: string
}

/** The instruction for the next gesture, led by the cue. */
export function Ask({ children, active = true, done = false, step, className }: AskProps) {
  return (
    <p className={`ask${done ? ' is-done' : active ? '' : ' is-waiting'}${className ? ` ${className}` : ''}`}>
      {done ? <Icon name="check" size={14} /> : <Cue active={active} />}
      {step !== undefined && <span className="ask-step">{step}.</span>}
      <span>{children}</span>
    </p>
  )
}
