import { useMemo } from 'react'
import { CodeFile, CommandBlock } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFile, pipelineFileName, stacks } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, STACKS, stackStore, useCi, useStack } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { stations, text } from './content'

const stackOptions = STACKS.map((id) => ({ value: id, label: stacks[id].label }))
const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

/** Inspect pattern for chapter 1.2: the station, its commands per stack, its place in the pipeline file. */
export function PipelineDetail({ lang, selected }: DetailProps) {
  const stack = useStack()
  const ci = useCi()
  const station = stations.find((s) => s.key === selected) ?? null
  const def = stacks[stack]
  const file = useMemo(() => pipelineFile(stack, ci), [stack, ci])

  return (
    <div className="detail">
      {station ? (
        <header className="detail-head">
          <span className="detail-dot" aria-hidden="true" />
          <h3>{station.name[lang]}</h3>
          <span className="detail-role">{station.role[lang]}</span>
        </header>
      ) : null}
      <p className="detail-text">{station ? station.detail[lang] : text.inspectHint[lang]}</p>

      {station && (
        <section className="detail-section">
          <div className="detail-row">
            <h4>{station.key === 'trigger' ? text.onYourLaptop[lang] : text.runnerRuns[lang]}</h4>
            <Tabs label={t('project', lang)} value={stack} options={stackOptions} onChange={stackStore.set} />
          </div>
          <CommandBlock commands={def.runs[station.key].commands} output={def.runs[station.key].output} />
          {(station.key === 'build' || station.key === 'artifact') && (
            <p className="detail-note">{def.note[lang]}</p>
          )}
        </section>
      )}

      <section className="detail-section">
        <div className="detail-row">
          <h4>{text.inTheFile[lang]}</h4>
          <Tabs label={t('ciSyntax', lang)} value={ci} options={ciOptions} onChange={ciStore.set} />
        </div>
        <div className="file-name">{pipelineFileName[ci]}</div>
        <CodeFile
          lines={file}
          highlight={station?.key ?? null}
          label={`${pipelineFileName[ci]} (${def.label})`}
        />
      </section>
    </div>
  )
}
