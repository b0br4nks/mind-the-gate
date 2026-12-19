import { PlainNotes } from '../../components/ui/PlainNotes'
import { t } from '../../i18n/strings'
import type { DetailProps } from '../types'
import { ask, pieces, text } from './content'

/** Inspect pattern for chapter 2.2: what an attacker could do with a part of the pipeline, a real case, and the defense. */
export function ThreatModelDetail({ lang, selected }: DetailProps) {
  const piece = pieces.find((p) => p.key === selected) ?? null
  const notes = <PlainNotes lang={lang} why={text.whyText} ask={ask} tools={text.toolsText} />
  if (!piece)
    return (
      <div className="detail">
        <p className="detail-text">{text.inspectHint[lang]}</p>
        {notes}
      </div>
    )

  return (
    <div className="detail">
      <header className="detail-head">
        <span className="detail-dot" aria-hidden="true" />
        <h3>{piece.name[lang]}</h3>
      </header>
      {piece.tech && (
        <p className="detail-muted">
          {t('technicalName', lang)}
          {lang === 'fr' ? ' : ' : ': '}
          {piece.tech}
        </p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.threat[lang]}</h4>
        <p className="detail-text">{piece.threat[lang]}</p>
      </section>

      {piece.incident && (
        <section className="detail-section">
          <h4 className="detail-label">{text.incident[lang]}</h4>
          <p className="detail-text">{piece.incident.text[lang]}</p>
          <p className="detail-text">
            <a href={piece.incident.url} target="_blank" rel="noreferrer">
              {piece.incident.label[lang]}
            </a>
          </p>
        </section>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.defense[lang]}</h4>
        <p className="detail-text">{piece.defense[lang]}</p>
      </section>
      {notes}
    </div>
  )
}
