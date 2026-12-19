import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { gate, notes, sections } from './content'

/** Detail tab of chapter 4.4: the gate, Target, the flaws really used, and exceptions. */
export function PolicyGateDetail({ lang }: DetailProps) {
  return (
    <PlainDetail lang={lang} head={{ name: gate.name[lang], body: gate.body[lang] }} notes={notes}>
      {sections.map((s) => (
        <section key={s.title.en} className="detail-section">
          <h4 className="detail-label">{s.title[lang]}</h4>
          <p className="detail-text">{s.body[lang]}</p>
          {s.url && s.link && (
            <p className="detail-text">
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.link[lang]}
              </a>
            </p>
          )}
        </section>
      ))}
    </PlainDetail>
  )
}
