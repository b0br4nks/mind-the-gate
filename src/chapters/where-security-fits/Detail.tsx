import type { DetailProps } from '../types'
import { problems, spots, text } from './content'

/** Inspect pattern for chapter 2.1: what it costs to catch the bug at a station, and what can detect problems there. */
export function WhereSecurityFitsDetail({ lang, selected }: DetailProps) {
  const spot = spots.find((s) => s.key === selected) ?? null
  const sep = lang === 'fr' ? ' : ' : ': '
  const seenHere = spot ? problems.filter((p) => p.seenBy[spot.key]) : []

  return (
    <div className="detail">
      {spot ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{spot.name[lang]}</h3>
            <span className="detail-role">{spot.role[lang]}</span>
          </header>
          <p className="detail-text">{spot.detail[lang]}</p>

          <section className="detail-section">
            <h4 className="detail-label">{text.ifCaught[lang]}</h4>
            <p className="detail-text">{spot.cost.story[lang]}</p>
            <ul className="fact-list">
              <li>
                <strong>{text.time[lang]}</strong>
                {sep}
                {spot.cost.time[lang]}
              </li>
              <li>
                <strong>{text.who[lang]}</strong>
                {sep}
                {spot.cost.who[lang]}
              </li>
              <li>
                <strong>{text.impact[lang]}</strong>
                {sep}
                {spot.cost.impact[lang]}
              </li>
            </ul>
          </section>

          <section className="detail-section">
            <h4 className="detail-label">{text.catchesHere[lang]}</h4>
            {seenHere.length ? (
              <ul className="fact-list">
                {seenHere.map((p) => (
                  <li key={p.key}>
                    <strong>{p.name[lang]}</strong>
                    {sep}
                    <code>{p.seenBy[spot.key]}</code>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="detail-text">{text.nothingHere[lang]}</p>
            )}
          </section>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.mythTitle[lang]}</h4>
        <p className="detail-text">{text.myth[lang]}</p>
      </section>
    </div>
  )
}
