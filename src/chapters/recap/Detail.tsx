import type { CSSProperties } from 'react'
import type { DetailProps } from '../types'
import { cases, lines, meetings, questions, STEP, text } from './content'

function Head({ children }: { children: string }) {
  return (
    <header className="detail-head">
      <span className="detail-dot" aria-hidden="true" />
      <h3>{children}</h3>
    </header>
  )
}

/** Detail tab of chapter 5.1: how to read the map, the real cases, then the questions to ask. */
export function RecapDetail({ lang, stepIndex }: DetailProps) {
  if (stepIndex === STEP.map)
    return (
      <div className="detail">
        <Head>{text.readMap[lang]}</Head>
        <ul className="recap-list">
          {lines.map((l) => (
            <li key={l.line} style={{ '--l': `var(--line-${l.line})`, '--on-l': `var(--on-line-${l.line})` } as CSSProperties}>
              <span className="plan-dot" aria-hidden="true">
                {l.line}
              </span>
              <div>
                <strong>{l.name[lang]}</strong>
                <p>{l.body[lang]}</p>
              </div>
            </li>
          ))}
        </ul>
        <section className="detail-section">
          <h4 className="detail-label">{text.meetings[lang]}</h4>
          {meetings.map((m) => (
            <p className="detail-text" key={m.name.en}>
              <strong className="recap-place">{m.name[lang]}.</strong> {m.body[lang]}
            </p>
          ))}
        </section>
        <p className="detail-note">{text.simplified[lang]}</p>
      </div>
    )

  if (stepIndex === STEP.attacks)
    return (
      <div className="detail">
        <Head>{text.cases[lang]}</Head>
        {cases.map((c) => (
          <section className="detail-section" key={c.url}>
            <h4 className="detail-label">{c.name[lang]}</h4>
            <p className="detail-text">
              {c.body[lang]}{' '}
              <a href={c.url} target="_blank" rel="noreferrer">
                {c.link[lang]}
              </a>
            </p>
          </section>
        ))}
      </div>
    )

  return (
    <div className="detail">
      <Head>{text.questions[lang]}</Head>
      <ol className="recap-questions">
        {questions.map((q) => (
          <li key={q.en}>{q[lang]}</li>
        ))}
      </ol>
    </div>
  )
}
