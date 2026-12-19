import { PlainNotes } from '../../components/ui/PlainNotes'
import type { StationKey } from '../../data/stations'
import { stations } from '../what-is-a-pipeline/content'
import type { DetailProps } from '../types'
import { ask, recipe, STATIONS, stationName, text } from './content'

/** Inspect pattern for chapter 1.4: a station and the recipe lines that describe it. */
export function ReadFileDetail({ lang, selected }: DetailProps) {
  const key = STATIONS.includes(selected as StationKey) ? (selected as StationKey) : null
  const station = stations.find((s) => s.key === key) ?? null

  return (
    <div className="detail">
      {key && station ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{stationName[key][lang]}</h3>
            <span className="detail-role">{station.role[lang]}</span>
          </header>
          <p className="detail-text">{station.detail[lang]}</p>
          <section className="detail-section">
            <h4 className="detail-label">{text.itsLines[lang]}</h4>
            <ul className="detail-list">
              {recipe
                .filter((l) => l.station === key)
                .map((l) => (
                  <li key={l.text.en}>{l.text[lang]}</li>
                ))}
            </ul>
          </section>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}
      <PlainNotes lang={lang} why={text.whyText} ask={ask} tools={text.toolsText} />
    </div>
  )
}
