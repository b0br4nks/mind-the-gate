import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { badge, expiry, notes, truth } from './content'

/** Detail tab of chapter 4.1: the badge, what the line simplifies, and why a badge should expire. */
export function LeastPrivilegeDetail({ lang }: DetailProps) {
  return (
    <PlainDetail lang={lang} head={{ name: badge.name[lang], body: badge.body[lang] }} notes={notes}>
      <section className="detail-section">
        <h4 className="detail-label">{truth.title[lang]}</h4>
        <p className="detail-text">{truth.body[lang]}</p>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{expiry.title[lang]}</h4>
        <p className="detail-text">{expiry.body[lang]}</p>
        <p className="detail-text">
          <a href={expiry.url} target="_blank" rel="noreferrer">
            {expiry.link[lang]}
          </a>
        </p>
      </section>
    </PlainDetail>
  )
}
