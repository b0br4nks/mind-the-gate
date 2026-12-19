import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { notes, seal, sections } from './content'

/** Detail tab of chapter 4.3: the seal, its limit with SolarWinds, and the origin record. */
export function SigningDetail({ lang }: DetailProps) {
  return (
    <PlainDetail lang={lang} head={{ name: seal.name[lang], body: seal.body[lang] }} notes={notes}>
      {sections.map((s) => (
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
