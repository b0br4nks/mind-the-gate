import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { notes, roles, text } from './content'

/** Inspect pattern for chapter 3.2: a station, and the PyTorch case. */
export function DependencyConfusionDetail({ lang, selected }: DetailProps) {
  const role = selected ? roles[selected] : undefined
  return (
    <PlainDetail lang={lang} head={role ? { name: role.name[lang], body: role.body[lang] } : null} notes={notes}>
      <section className="detail-section">
        <h4 className="detail-label">{text.realCase[lang]}</h4>
        <p className="detail-text">{text.realCaseText[lang]}</p>
        <p className="detail-text">
          <a href="https://pytorch.org/blog/compromised-nightly-dependency/" target="_blank" rel="noreferrer">
            {text.realCaseSource[lang]}
          </a>
        </p>
      </section>
    </PlainDetail>
  )
}
