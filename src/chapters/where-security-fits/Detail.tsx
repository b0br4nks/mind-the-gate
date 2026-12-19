import { PlainNotes } from '../../components/ui/PlainNotes'
import { t } from '../../i18n/strings'
import type { DetailProps } from '../types'
import { ask, checks, problems, spots, text, tools } from './content'

/** Inspect pattern for chapter 2.1: what it costs to catch the bug at a station, and what can detect problems there. */
export function WhereSecurityFitsDetail({ lang, selected }: DetailProps) {
  const spot = spots.find((s) => s.key === selected) ?? null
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
            <dl className="fact-list">
              <dt>{text.time[lang]}</dt>
              <dd>{spot.cost.time[lang]}</dd>
              <dt>{text.who[lang]}</dt>
              <dd>{spot.cost.who[lang]}</dd>
              <dt>{text.impact[lang]}</dt>
              <dd>{spot.cost.impact[lang]}</dd>
            </dl>
          </section>

          <section className="detail-section">
            <h4 className="detail-label">{text.catchesHere[lang]}</h4>
            {seenHere.length ? (
              <dl className="fact-list">
                {seenHere.map((p) => [
                  <dt key={`t-${p.key}`}>{p.name[lang]}</dt>,
                  <dd key={`d-${p.key}`}>{tools[p.seenBy[spot.key]!].name[lang]}</dd>,
                ])}
              </dl>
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

      <PlainNotes lang={lang} why={text.whyText} ask={ask} tools={text.toolsText} />

      <section className="detail-section">
        <h4 className="detail-label">{t('technicalName', lang)}</h4>
        <dl className="fact-list detail-muted">
          {[...checks, { name: text.componentCheck, tech: 'SCA' }].map((c) => [
            <dt key={`t-${c.name.en}`}>{c.name[lang]}</dt>,
            <dd key={`d-${c.name.en}`}>{c.tech}</dd>,
          ])}
        </dl>
      </section>
    </div>
  )
}
