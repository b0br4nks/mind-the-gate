import { PlainNotes } from '../../components/ui/PlainNotes'
import { t } from '../../i18n/strings'
import type { DetailProps } from '../types'
import { ask, checkName, checkReads, CHECKS, text, type CheckKey } from './content'

type PipelineKey = 'build' | 'staging' | 'dast' | 'prod'
const isCheck = (id: string | null): id is CheckKey => !!id && (CHECKS as string[]).includes(id)
const isPipeline = (id: string | null): id is PipelineKey => !!id && ['build', 'staging', 'dast', 'prod'].includes(id)

/** Inspect pattern for chapter 2.8: a station, and where the attack test runs. */
export function DastDetail({ lang, selected }: DetailProps) {
  // "dast" is both the gate and a check of the challenge: the gate's wording fits both.
  const head = isPipeline(selected)
    ? { name: text[selected][lang], body: text.stationRole[selected][lang] }
    : isCheck(selected)
      ? { name: checkName[selected][lang], body: checkReads[selected][lang] }
      : null

  return (
    <div className="detail">
      {head ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{head.name}</h3>
          </header>
          <p className="detail-text">{head.body}</p>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}
      <section className="detail-section">
        <h4 className="detail-label">{text.where[lang]}</h4>
        <p className="detail-text">{text.whereText[lang]}</p>
      </section>
      <PlainNotes lang={lang} why={text.whyText} ask={ask} tools={text.toolsText} />
      <section className="detail-section">
        <h4 className="detail-label">{t('technicalName', lang)}</h4>
        <ul className="detail-list detail-muted">
          {text.techTerms[lang].split('|').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
