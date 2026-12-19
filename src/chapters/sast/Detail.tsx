import { PlainNotes } from '../../components/ui/PlainNotes'
import { t } from '../../i18n/strings'
import type { DetailProps } from '../types'
import { ask, text } from './content'

const list = (s: string) => s.split('|')

/** Inspect pattern for chapter 2.4: the reach and limits of code analysis. */
export function SastDetail({ lang }: DetailProps) {
  return (
    <div className="detail">
      <p className="detail-text">{text.inspectHint[lang]}</p>
      <section className="detail-section">
        <h4 className="detail-label">{text.sees[lang]}</h4>
        <ul className="detail-list">
          {list(text.seesList[lang]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.misses[lang]}</h4>
        <ul className="detail-list">
          {list(text.missesList[lang]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <PlainNotes lang={lang} why={text.whyText} ask={ask} tools={text.toolsText} />
      <section className="detail-section">
        <h4 className="detail-label">{t('technicalName', lang)}</h4>
        <ul className="detail-list detail-muted">
          {list(text.techTerms[lang]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
