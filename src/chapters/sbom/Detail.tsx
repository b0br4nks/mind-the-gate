import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { label, law, notes, real } from './content'

/** Detail tab of chapter 4.2: the label, Log4Shell, and the European law on ingredient lists. */
export function SbomDetail({ lang }: DetailProps) {
  return (
    <PlainDetail lang={lang} head={{ name: label.name[lang], body: label.body[lang] }} notes={notes}>
      {[real, law].map((s) => (
        <section key={s.url} className="detail-section">
          <h4 className="detail-label">{s.title[lang]}</h4>
          <p className="detail-text">{s.body[lang]}</p>
          <p className="detail-text">
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.link[lang]}
            </a>
          </p>
        </section>
      ))}
    </PlainDetail>
  )
}
