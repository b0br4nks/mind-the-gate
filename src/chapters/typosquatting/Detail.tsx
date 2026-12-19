import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { notes, roles, text } from './content'

/** Inspect pattern for chapter 3.1: a station, and the forms the trap takes. */
export function TyposquattingDetail({ lang, selected }: DetailProps) {
  const role = selected ? roles[selected] : undefined
  return (
    <PlainDetail lang={lang} head={role ? { name: role.name[lang], body: role.body[lang] } : null} notes={notes}>
      <section className="detail-section">
        <h4 className="detail-label">{text.formsTitle[lang]}</h4>
        <ul className="detail-list">
          {text.forms[lang].split('|').map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="detail-text">{text.aiNote[lang]}</p>
        <p className="detail-text">
          <a href="https://arxiv.org/abs/2406.10279" target="_blank" rel="noreferrer">
            {text.aiSource[lang]}
          </a>
        </p>
      </section>
    </PlainDetail>
  )
}
