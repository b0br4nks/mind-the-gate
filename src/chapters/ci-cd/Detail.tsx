import { useState } from 'react'
import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, stacks, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, useStack, type CiSystem } from '../../lib/prefs'
import type { DetailProps } from '../types'
import {
  MODES,
  modeName,
  modeOfStep,
  modeShort,
  stations,
  text,
  whoLabel,
  whoRuns,
  type Mode,
} from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

/** The release jobs of a pipeline file for each practice. Highlighted lines carry the human decision. */
function releaseJobs(mode: Mode, ci: CiSystem, artifact: string): FileLine[] {
  const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
  const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))
  if (ci === 'github') {
    if (mode === 'ci')
      return [
        ...plain('jobs:', '  build-and-test:', '    runs-on: ubuntu-latest', '    steps: [...]', ''),
        ...hl('# no release job: packaging and deploying', '# are done by hand, outside the pipeline'),
      ]
    return [
      ...plain(
        'jobs:',
        '  build-and-test: [...]',
        '  staging:',
        '    needs: build-and-test',
        '    environment: staging',
        `    steps: [./deploy.sh ${artifact} --env staging]`,
        '',
        '  production:',
        '    needs: staging',
      ),
      ...(mode === 'delivery'
        ? hl(
            '    environment: production',
            '    # Settings > Environments > production:',
            '    # "Required reviewers" pauses this job',
            '    # until someone approves it',
          )
        : plain('    environment: production')),
      ...plain(`    steps: [./deploy.sh ${artifact} --env production]`),
    ]
  }
  if (mode === 'ci')
    return [
      ...plain('stages: [build, test]', ''),
      ...hl('# no deploy stage: packaging and deploying', '# are done by hand, outside the pipeline'),
    ]
  return [
    ...plain(
      'stages: [build, test, package, staging, production]',
      '',
      'deploy-staging:',
      '  stage: staging',
      '  environment: staging',
      `  script: [./deploy.sh ${artifact} --env staging]`,
      '',
      'deploy-production:',
      '  stage: production',
      '  environment: production',
    ),
    ...(mode === 'delivery' ? hl('  when: manual   # waits for a click') : []),
    ...plain(`  script: [./deploy.sh ${artifact} --env production]`),
  ]
}

/** Inspect pattern for chapter 1.3: who triggers each station, and how the approval is written. */
export function CiCdDetail({ lang, stepIndex, selected }: DetailProps) {
  const stack = useStack()
  const ci = useCi()
  const stepMode = modeOfStep(stepIndex) ?? 'delivery'
  const [own, setOwn] = useState<Mode>(stepMode)
  const [prevStep, setPrevStep] = useState(stepIndex)
  if (prevStep !== stepIndex) {
    setPrevStep(stepIndex)
    setOwn(stepMode)
  }
  const mode = own
  const setMode = setOwn
  const station = stations.find((s) => s.key === selected) ?? null
  const file = releaseJobs(mode, ci, stacks[stack].artifact)

  return (
    <div className="detail">
      {station && (
        <header className="detail-head">
          <span className="detail-dot" aria-hidden="true" />
          <h3>{station.name[lang]}</h3>
          <span className="detail-role">{station.role[lang]}</span>
        </header>
      )}
      <p className="detail-text">{station ? station.detail[lang] : text.inspectHint[lang]}</p>

      <section className="detail-section">
        <h4 className="detail-label">{text.whoTable[lang]}</h4>
        <table className="who-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">{t('station', lang)}</span>
              </th>
              {MODES.map((m) => (
                <th key={m} scope="col" className={m === mode ? 'is-mode' : ''}>
                  <abbr title={modeName[m][lang]}>{modeShort[m][lang]}</abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stations.map((st, i) => (
              <tr key={st.key} className={st.key === selected ? 'is-selected' : ''}>
                <th scope="row">{st.name[lang]}</th>
                {MODES.map((m) => {
                  const who = whoRuns(m, i)
                  return (
                    <td key={m} className={`who-${who}${m === mode ? ' is-mode' : ''}`}>
                      {whoLabel[who][lang]}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="detail-section">
        <div className="detail-row">
          <h4>{text.inTheFile[lang]}</h4>
          <Tabs label={t('ciSyntax', lang)} value={ci} options={ciOptions} onChange={ciStore.set} />
        </div>
        <Tabs
          label={text.practice[lang]}
          value={mode}
          options={MODES.map((m) => ({ value: m, label: modeShort[m][lang] }))}
          onChange={setMode}
          className="detail-tabs"
        />
        <div className="file-name">{pipelineFileName[ci]}</div>
        <CodeFile lines={file} highlight="deploy" label={`${pipelineFileName[ci]} (${modeName[mode][lang]})`} />
      </section>
    </div>
  )
}
