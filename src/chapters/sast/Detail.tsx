import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, type CiSystem } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { text } from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

/** The SAST job, in both CI syntaxes. */
function sastJob(ci: CiSystem): FileLine[] {
  const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
  const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))
  if (ci === 'github')
    return [
      ...plain('  sast:', '    runs-on: ubuntu-latest'),
      ...hl('    container:', '      image: semgrep/semgrep'),
      ...plain('    steps:', '      - uses: actions/checkout@v7'),
      ...hl('      - run: semgrep scan --config p/default --error'),
    ]
  return [...plain('include:'), ...hl('  - template: Jobs/SAST.gitlab-ci.yml')]
}

const list = (s: string) => s.split('|')

/** Inspect pattern for chapter 2.4: the reach and limits of SAST, and the job that runs it. */
export function SastDetail({ lang }: DetailProps) {
  const ci = useCi()
  return (
    <div className="detail">
      <p className="detail-text">{text.inspectHint[lang]}</p>
      <section className="detail-section">
        <h4 className="detail-label">{text.sees[lang]}</h4>
        <ul className="fact-list">
          {list(text.seesList[lang]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.misses[lang]}</h4>
        <ul className="fact-list">
          {list(text.missesList[lang]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.tools[lang]}</h4>
        <p className="detail-text">{text.toolsText[lang]}</p>
      </section>
      <section className="detail-section">
        <div className="detail-row">
          <h4>{text.inThePipeline[lang]}</h4>
          <Tabs label={t('ciSyntax', lang)} value={ci} options={ciOptions} onChange={ciStore.set} />
        </div>
        <div className="file-name">{pipelineFileName[ci]}</div>
        <CodeFile lines={sastJob(ci)} highlight="deploy" label={pipelineFileName[ci]} />
        {ci === 'gitlab' && <p className="detail-text muted">{text.gitlabNote[lang]}</p>}
      </section>
    </div>
  )
}
