import { useRef, type KeyboardEvent, type ReactNode } from 'react'

export interface TabOption<T extends string> {
  value: T
  label: ReactNode
}

interface Props<T extends string> {
  label: string
  value: T
  options: readonly TabOption<T>[]
  onChange: (value: T) => void
  /** 'segmented' for small pickers, 'underline' for panel tabs. */
  variant?: 'segmented' | 'underline'
  /** When set, tabs point to a panel with id `${idPrefix}-panel`. */
  idPrefix?: string
  className?: string
}

/** Accessible tabs: arrow keys, Home and End move the selection (roving tabindex). */
export function Tabs<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = 'segmented',
  idPrefix,
  className,
}: Props<T>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const n = options.length
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % n
    else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    if (next < 0) return
    e.preventDefault()
    e.stopPropagation()
    onChange(options[next].value)
    buttons.current[next]?.focus()
  }

  return (
    <div role="tablist" aria-label={label} className={`tabs tabs-${variant} ${className ?? ''}`}>
      {options.map((option, i) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttons.current[i] = el
            }}
            type="button"
            role="tab"
            id={idPrefix ? `${idPrefix}-tab-${option.value}` : undefined}
            aria-controls={idPrefix ? `${idPrefix}-panel` : undefined}
            aria-selected={selected}
            tabIndex={selected || (i === 0 && !options.some((o) => o.value === value)) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
