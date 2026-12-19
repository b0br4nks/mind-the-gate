import { PlainNotes } from '../../components/ui/PlainNotes'
import { t } from '../../i18n/strings'
import type { DetailProps } from '../types'
import { ask, history, text } from './content'

/** Inspect pattern for chapter 2.3: what a saved version holds, what to do after a leak, and where a password should live. */
export function SecretsDetail({ lang, selected }: DetailProps) {
  const save = history.find((s) => s.id === selected) ?? null

  return (
    <div className="detail">
      {save ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{save.name[lang]}</h3>
            <span className="detail-role">{save.message[lang]}</span>
          </header>
          <p className="detail-text">{save.leaks ? text.stillThere[lang] : text.noLeakHere[lang]}</p>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.reflexes[lang]}</h4>
        <ol className="runbook">
          {text.reflexList[lang].split('|').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>

      <section className="detail-section">
        <h4 className="detail-label">{text.whereTitle[lang]}</h4>
        <p className="detail-text">{text.whereText[lang]}</p>
      </section>

      <PlainNotes lang={lang} why={text.whyText} ask={ask} tools={text.toolsText} />

      <section className="detail-section">
        <h4 className="detail-label">{t('technicalName', lang)}</h4>
        <ul className="detail-list detail-muted">
          {text.techTerms[lang].split('|').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
