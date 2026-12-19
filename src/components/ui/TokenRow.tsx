import { Cue } from './Ask'

interface TokenRowProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T | null
  onPick: (value: T) => void
  /** True while the scene waits for a first pick. */
  cue: boolean
}

/** A row of choices the learner must try, one at a time. */
export function TokenRow<T extends string>({ label, options, value, onPick, cue }: TokenRowProps<T>) {
  return (
    <div className="fix-bar">
      <div className="token-row" role="group" aria-label={label}>
        <Cue active={cue} />
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className="btn token"
            aria-pressed={value === o.value}
            onClick={() => onPick(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
