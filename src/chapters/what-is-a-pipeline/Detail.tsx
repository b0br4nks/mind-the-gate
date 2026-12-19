import { PlainNotes } from '../../components/ui/PlainNotes'
import type { DetailProps } from '../types'
import { ask, stations, text } from './content'

/** Inspect pattern for chapter 1.2: what a station does and what a failure there means. */
export function PipelineDetail({ lang, selected }: DetailProps) {
  const station = stations.find((s) => s.key === selected) ?? null

  return (
    <div className="detail">
      {station ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{station.name[lang]}</h3>
            <span className="detail-role">{station.role[lang]}</span>
          </header>
          <p className="detail-text">{station.detail[lang]}</p>
          <section className="detail-section">
            <h4 className="detail-label">{text.whatHappens[lang]}</h4>
            <ul className="detail-list">
              {station.actions.map((a) => (
                <li key={a.en}>{a[lang]}</li>
              ))}
            </ul>
          </section>
          <section className="detail-section">
            <h4 className="detail-label">{text.ifFails[lang]}</h4>
            <p className="detail-risk">{station.ifFails[lang]}</p>
          </section>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}
      <PlainNotes lang={lang} why={text.whyText} ask={ask} />
    </div>
  )
}
