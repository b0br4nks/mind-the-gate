import type { CSSProperties } from 'react'
import type { ChapterStep } from '../../chapters/types'
import { t, type Lang } from '../../i18n/strings'

interface Props {
  lang: Lang
  steps: ChapterStep[]
  index: number
  onSelect: (index: number) => void
}

/** The chapter's steps drawn as a small metro line. The filled part glides with CSS transforms. */
/** Expects the line color variables (--c, --on-c) from a parent. */
export function StepTimeline({ lang, steps, index, onSelect }: Props) {
  const n = steps.length
  const progress = n > 1 ? index / (n - 1) : 0
  return (
    <nav className={`timeline${n > 5 ? ' is-dense' : ''}`} aria-label={t('inThisChapter', lang)} style={{ '--n': n } as CSSProperties}>
      <div className="timeline-head">
        <span>{t('inThisChapter', lang)}</span>
        <span className="tabular">
          {t('step', lang)} {index + 1} {t('of', lang)} {n}
        </span>
      </div>
      <div className="timeline-rail">
        <div className="timeline-track" aria-hidden="true">
          <span className="timeline-fill" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <ol>
          {steps.map((step, i) => {
            const state = i < index ? 'done' : i === index ? 'current' : 'todo'
            return (
              <li key={i}>
                <button
                  className={`timeline-stop is-${state} stop-${step.kind}`}
                  aria-current={i === index ? 'step' : undefined}
                  onClick={() => onSelect(i)}
                  style={{ transitionDelay: i <= index ? `${(i / Math.max(n - 1, 1)) * 280}ms` : '0ms' }}
                >
                  <span className="timeline-dot">{i + 1}</span>
                  <span className="timeline-label">{step.short[lang]}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </nav>
  )
}
