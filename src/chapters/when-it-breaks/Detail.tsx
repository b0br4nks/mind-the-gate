import { PlainNotes } from '../../components/ui/PlainNotes'
import { stations } from '../what-is-a-pipeline/content'
import type { DetailProps } from '../types'
import { ask, failingReport, text } from './content'

/** Inspect pattern for chapter 1.5: what the report says about each station, and the method. */
export function WhenItBreaksDetail({ lang, selected }: DetailProps) {
  const station = stations.find((s) => s.key === selected) ?? null
  const lines = station ? failingReport.filter((e) => e.station === station.key) : []

  return (
    <div className="detail">
      {station ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{station.name[lang]}</h3>
            <span className="detail-role">{station.role[lang]}</span>
          </header>
          <section className="detail-section">
            <h4 className="detail-label">{text.linesInRun[lang]}</h4>
            {lines.length ? (
              <ul className="detail-list">
                {lines.map((e) => (
                  <li key={e.text.en} className={e.tone === 'fail' ? 'is-block' : undefined}>
                    {e.text[lang].trim()}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="detail-note">{text.notReached[lang]}</p>
            )}
          </section>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}
      <section className="detail-section">
        <h4 className="detail-label">{text.method[lang]}</h4>
        <ol className="detail-list">
          {text.methodSteps.map((s) => (
            <li key={s.en}>{s[lang]}</li>
          ))}
        </ol>
      </section>
      <PlainNotes lang={lang} why={text.whyText} ask={ask} />
    </div>
  )
}
