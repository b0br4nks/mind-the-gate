import { PlainNotes } from '../../components/ui/PlainNotes'
import { t } from '../../i18n/strings'
import type { DetailProps } from '../types'
import { ask, text } from './content'

/** Inspect pattern for chapter 2.6: good habits for images, and the names the team uses. */
export function ContainersDetail({ lang }: DetailProps) {
  return (
    <div className="detail">
      <section className="detail-section">
        <h4 className="detail-label">{text.reflexes[lang]}</h4>
        <ol className="runbook">
          {text.reflexList[lang].split('|').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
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
