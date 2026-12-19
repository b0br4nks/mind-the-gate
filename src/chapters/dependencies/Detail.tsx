import type { DetailProps } from '../types'
import { parentsOf, pkgOf, pkgs, text, type PkgId } from './content'

const isPkg = (id: string | null): id is PkgId => !!id && pkgs.some((p) => p.id === id)

/** Inspect pattern for chapter 2.5: a component, who brought it in, and what to ask the team. */
export function DependenciesDetail({ lang, selected }: DetailProps) {
  const pkg = isPkg(selected) ? pkgOf(selected) : null
  const colon = lang === 'fr' ? '\u00a0: ' : ': '

  return (
    <div className="detail">
      {pkg ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{pkg.label[lang]}</h3>
          </header>
          <p className="detail-text">
            {pkg.role[lang]}
            {pkg.dev && ` · ${text.testsOnly[lang]}`}
          </p>
          {pkg.depth > 0 && (
            <p className="detail-text">
              {pkg.depth === 1
                ? text.chosenByTeam[lang]
                : `${text.broughtBy[lang]}${colon}${parentsOf(pkg.id)
                    .map((p) => pkgOf(p).label[lang])
                    .join(', ')}.`}
            </p>
          )}
          {pkg.depth > 0 && (
            <p className="detail-text detail-muted">
              {text.realName[lang]}
              {colon}
              {pkg.id} {pkg.version}
            </p>
          )}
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
