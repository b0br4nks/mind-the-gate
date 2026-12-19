import { PlainNotes } from '../../components/ui/PlainNotes'
import type { DetailProps } from '../types'
import { ask, deploySteps, text } from './content'

/** Inspect pattern for chapter 1.1: what each manual gesture is, and what can go wrong with it. */
export function WhyAutomateDetail({ lang, selected }: DetailProps) {
  const step = deploySteps.find((s) => s.key === selected) ?? null
  const notes = <PlainNotes lang={lang} why={text.whyText} ask={ask} tools={text.toolsText} />

  if (!step) {
    return (
      <div className="detail">
        <p className="detail-text">{text.inspectHint[lang]}</p>
        <section className="detail-section">
          <h4 className="detail-label">{text.checklist[lang]}</h4>
          <ol className="detail-list">
            {deploySteps.map((s) => (
              <li key={s.key}>
                <strong>{s.name[lang]}</strong> · {s.gesture[lang]}
              </li>
            ))}
          </ol>
        </section>
        {notes}
      </div>
    )
  }

  return (
    <div className="detail">
      <header className="detail-head">
        <span className="detail-dot" aria-hidden="true" />
        <h3>{step.name[lang]}</h3>
        <span className="detail-role">
          {step.manualMinutes} min / {step.pipelineSeconds} s
        </span>
      </header>
      <section className="detail-section">
        <h4 className="detail-label">{text.whatHumanDoes[lang]}</h4>
        <p className="detail-text">{step.gesture[lang]}</p>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.whatCanGoWrong[lang]}</h4>
        <p className="detail-risk">{step.risk[lang]}</p>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.inPipeline[lang]}</h4>
        <p className="detail-note">{text.inPipelineText[lang]}</p>
      </section>
      {notes}
    </div>
  )
}
