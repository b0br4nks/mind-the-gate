import type { ReactNode } from 'react'
import { t, type Lang, type Localized } from '../../i18n/strings'
import { PlainNotes } from './PlainNotes'

export interface DetailNotes {
  hint: Localized
  why: Localized
  ask: Localized[]
  tools?: Localized
  /** Technical names, separated by "|". */
  terms: Localized
}

interface PlainDetailProps {
  lang: Lang
  /** The inspected element, or null to show the hint. */
  head: { name: string; body: string } | null
  notes: DetailNotes
  children?: ReactNode
}

/** A whole Detail tab: the inspected element, the chapter's own sections, then the closing notes. */
export function PlainDetail({ lang, head, notes, children }: PlainDetailProps) {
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
        <p className="detail-text">{notes.hint[lang]}</p>
      )}
      {children}
      <PlainNotes lang={lang} why={notes.why} ask={notes.ask} tools={notes.tools} />
      <section className="detail-section">
        <h4 className="detail-label">{t('technicalName', lang)}</h4>
        <ul className="detail-list detail-muted">
          {notes.terms[lang].split('|').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
