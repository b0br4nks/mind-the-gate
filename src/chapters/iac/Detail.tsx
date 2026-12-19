import type { DetailProps } from '../types'
import { doorText, resources, text, type ResKey } from './content'

const isRes = (id: string | null): id is ResKey => !!id && resources.some((r) => r.key === id)

/** Inspect pattern for chapter 2.7: a resource, who should get in, and what to ask the team. */
export function IacDetail({ lang, selected }: DetailProps) {
  const res = isRes(selected) ? resources.find((r) => r.key === selected)! : null
  const colon = lang === 'fr' ? '\u00a0: ' : ': '

  return (
    <div className="detail">
      {res ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{res.name[lang]}</h3>
          </header>
          <p className="detail-text">{res.role[lang]}</p>
          <section className="detail-section">
            <h4 className="detail-label">{text.door[lang]}</h4>
            <p className="detail-text">{doorText[res.key][lang]}</p>
          </section>
          <p className="detail-text detail-muted">
            {text.realName[lang]}
            {colon}
            {res.address}
          </p>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.whyTitle[lang]}</h4>
        <p className="detail-text">{text.whyText[lang]}</p>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.askTitle[lang]}</h4>
        <ul className="detail-list">
          {text.ask.map((q) => (
            <li key={q.en}>{q[lang]}</li>
          ))}
        </ul>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.toolsTitle[lang]}</h4>
        <p className="detail-text">{text.toolsText[lang]}</p>
      </section>
    </div>
  )
}
