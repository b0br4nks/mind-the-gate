import { CodeFile } from '../../components/ui/Code'
import { ciLabel, pipelineFile, type StationKey } from '../../data/stacks'
import { CI_SYSTEMS, useStack } from '../../lib/prefs'
import { stations } from '../what-is-a-pipeline/content'
import type { DetailProps } from '../types'
import { rosetta, STATIONS, text } from './content'

/** Inspect pattern for chapter 1.4: the same station in both syntaxes, and a key-by-key phrasebook. */
export function ReadFileDetail({ lang, selected }: DetailProps) {
  const stack = useStack()
  const key = STATIONS.includes(selected as StationKey) ? (selected as StationKey) : null
  const station = stations.find((s) => s.key === key) ?? null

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
          {CI_SYSTEMS.map((ci) => (
            <section key={ci} className="detail-section">
              <h4 className="detail-label">
                {text.itsLines[lang]} · {ciLabel[ci]}
              </h4>
              <CodeFile
                lines={pipelineFile(stack, ci).filter((l) => l.station === key)}
                highlight={null}
                label={`${station.name[lang]} (${ciLabel[ci]})`}
              />
            </section>
          ))}
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.rosetta[lang]}</h4>
        <table className="who-table rosetta">
          <thead>
            <tr>
              <th scope="col">{text.idea[lang]}</th>
              <th scope="col">GitHub</th>
              <th scope="col">GitLab</th>
            </tr>
          </thead>
          <tbody>
            {rosetta.map((row) => (
              <tr key={row.github} className={key && row.stations.includes(key) ? 'is-selected' : ''}>
                <th scope="row">{row.idea[lang]}</th>
                <td>
                  <code>{row.github}</code>
                </td>
                <td>
                  <code>{row.gitlab}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
