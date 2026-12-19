import { t, type Lang, type Localized } from '../../i18n/strings'

interface PlainNotesProps {
  lang: Lang
  why: Localized
  ask: Localized[]
  tools?: Localized
}

/** The closing sections of a plain chapter's Detail tab: why it matters, questions to ask, common tools. */
export function PlainNotes({ lang, why, ask, tools }: PlainNotesProps) {
  return (
    <>
      <section className="detail-section">
        <h4 className="detail-label">{t('whyTitle', lang)}</h4>
        <p className="detail-text">{why[lang]}</p>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{t('askTitle', lang)}</h4>
        <ul className="detail-list">
          {ask.map((q) => (
            <li key={q.en}>{q[lang]}</li>
          ))}
        </ul>
      </section>
      {tools && (
        <section className="detail-section">
          <h4 className="detail-label">{t('toolsTitle', lang)}</h4>
          <p className="detail-text">{tools[lang]}</p>
        </section>
      )}
    </>
  )
}
