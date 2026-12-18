import { CommandBlock } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { stacks } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { STACKS, stackStore, useStack } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { deploySteps, text } from './content'

const stackOptions = STACKS.map((id) => ({ value: id, label: stacks[id].label }))

/** Inspect pattern for chapter 1.1: the risk of each manual gesture, and the human's checklist. */
export function WhyAutomateDetail({ lang, selected }: DetailProps) {
  const stack = useStack()
  const step = deploySteps.find((s) => s.key === selected) ?? null

  const stackTabs = <Tabs label={t('project', lang)} value={stack} options={stackOptions} onChange={stackStore.set} />

  if (!step) {
    return (
      <div className="detail">
        <p className="detail-text">{text.inspectHint[lang]}</p>
        <section className="detail-section">
          <div className="detail-row">
            <h4>{text.runbook[lang]}</h4>
            {stackTabs}
          </div>
          <ol className="runbook">
            {deploySteps.map((s) => (
              <li key={s.key}>
                <span className="runbook-name">{s.name[lang]}</span>
                <code>{s.commands[stack]}</code>
              </li>
            ))}
          </ol>
        </section>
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
        <h4 className="detail-label">{text.whatCanGoWrong[lang]}</h4>
        <p className="detail-risk">{step.risk[lang]}</p>
      </section>
      <section className="detail-section">
        <div className="detail-row">
          <h4>{text.byHandCmd[lang]}</h4>
          {stackTabs}
        </div>
        <CommandBlock commands={[step.commands[stack]]} />
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.inPipeline[lang]}</h4>
        <p className="detail-note">{text.inPipelineText[lang]}</p>
      </section>
    </div>
  )
}
