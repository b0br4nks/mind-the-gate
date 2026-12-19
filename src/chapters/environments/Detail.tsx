import { PlainNotes } from '../../components/ui/PlainNotes'
import type { DetailProps } from '../types'
import { ask, dbName, envs, logsName, text } from './content'

/** Inspect pattern for chapter 1.6: what an environment is for, and the settings it gives the program. */
export function EnvironmentsDetail({ lang, selected }: DetailProps) {
  const env = envs.find((e) => e.key === selected) ?? null
  const isBuild = selected === 'build'
  const cell = (key: string) => (key === env?.key ? 'is-mode' : '')

  return (
    <div className="detail">
      {env || isBuild ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{env ? env.name[lang] : text.build[lang]}</h3>
            {env && <span className="detail-role">{env.role[lang]}</span>}
          </header>
          <p className="detail-text">{env ? env.detail[lang] : text.buildDetail[lang]}</p>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.settings[lang]}</h4>
        <table className="who-table env-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">{text.settings[lang]}</span>
              </th>
              {envs.map((e) => (
                <th key={e.key} scope="col" className={cell(e.key)}>
                  {e.name[lang]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{text.database[lang]}</th>
              {envs.map((e) => (
                <td key={e.key} className={cell(e.key)}>
                  {dbName[e.config.db][lang]}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{text.logs[lang]}</th>
              {envs.map((e) => (
                <td key={e.key} className={cell(e.key)}>
                  {logsName[e.config.logs][lang]}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{text.machines[lang]}</th>
              {envs.map((e) => (
                <td key={e.key} className={cell(e.key)}>
                  {e.config.machines}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>
      <PlainNotes lang={lang} why={text.whyText} ask={ask} />
    </div>
  )
}
