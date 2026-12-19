import type { ChapterStep, StepKind } from '../../chapters/types'
import { t, type Lang, type UiKey } from '../../i18n/strings'
import { Icon } from '../ui/Icon'

const kindKey: Record<StepKind, UiKey> = {
  concept: 'kindConcept',
  practice: 'kindPractice',
  challenge: 'kindChallenge',
  recap: 'kindRecap',
}

interface Props {
  lang: Lang
  steps: ChapterStep[]
  index: number
  onGo: (index: number) => void
}

/** The current step's explanation, with previous / next. Re-animates on every step. */
export function StepCard({ lang, steps, index, onGo }: Props) {
  const step = steps[index]
  const next = steps[index + 1]
  return (
    <section className="step-card" aria-live="polite">
      <div className="step-meta">
        <span className="tabular">
          {t('step', lang)} {index + 1} / {steps.length}
        </span>
        <span className={`kind kind-${step.kind}`}>{t(kindKey[step.kind], lang)}</span>
      </div>
      <div className="step-body" key={index}>
        <h2>{step.title[lang]}</h2>
        <p>{step.text[lang]}</p>
        {step.keyIdea && (
          <aside className="key-idea">
            <Icon name="spark" />
            <div>
              <strong>{t('keyIdea', lang)}</strong>
              <p>{step.keyIdea[lang]}</p>
            </div>
          </aside>
        )}
        {step.source && (
          <p className="step-source">
            {t('source', lang)} :{' '}
            <a href={step.source.url} target="_blank" rel="noreferrer">
              {step.source.label[lang]}
            </a>
          </p>
        )}
      </div>
      <div className="step-nav">
        <button className="btn" onClick={() => onGo(index - 1)} disabled={index === 0}>
          <Icon name="left" size={16} />
          {t('previous', lang)}
        </button>
        <button className="btn primary step-next" onClick={() => onGo(index + 1)} disabled={!next}>
          <span>
            {t('next', lang)}
            {next && <span className="step-next-name">{lang === 'fr' ? ' : ' : ': '}{next.short[lang]}</span>}
          </span>
          <Icon name="right" size={16} />
        </button>
      </div>
      <div className="kbd-hint" aria-hidden="true">
        <kbd>←</kbd>
        <kbd>→</kbd> {t('keysStep', lang)} · <kbd>R</kbd> {t('keysReplay', lang)} · <kbd>Space</kbd> {t('keysPause', lang)}
      </div>
    </section>
  )
}
