import { PlainNotes } from '../../components/ui/PlainNotes'
import { t } from '../../i18n/strings'
import type { DetailProps } from '../types'
import { ask, MODES, modeName, modeOfStep, modeShort, stations, text, whoLabel, whoRuns } from './content'

/** Inspect pattern for chapter 1.3: who triggers each station in each practice. */
export function CiCdDetail({ lang, stepIndex, selected }: DetailProps) {
  const mode = modeOfStep(stepIndex)
  const station = stations.find((s) => s.key === selected) ?? null

  return (
    <div className="detail">
      {station && (
        <header className="detail-head">
          <span className="detail-dot" aria-hidden="true" />
          <h3>{station.name[lang]}</h3>
          <span className="detail-role">{station.role[lang]}</span>
        </header>
      )}
      <p className="detail-text">{station ? station.detail[lang] : text.inspectHint[lang]}</p>

      <section className="detail-section">
        <h4 className="detail-label">{text.whoTable[lang]}</h4>
        <table className="who-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">{t('station', lang)}</span>
              </th>
              {MODES.map((m) => (
                <th key={m} scope="col" className={m === mode ? 'is-mode' : ''}>
                  <abbr title={modeName[m][lang]}>{modeShort[m][lang]}</abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stations.map((st, i) => (
              <tr key={st.key} className={st.key === selected ? 'is-selected' : ''}>
                <th scope="row">{st.name[lang]}</th>
                {MODES.map((m) => {
                  const who = whoRuns(m, i)
                  return (
                    <td key={m} className={`who-${who}${m === mode ? ' is-mode' : ''}`}>
                      {whoLabel[who][lang]}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <PlainNotes lang={lang} why={text.whyText} ask={ask} />
    </div>
  )
}
