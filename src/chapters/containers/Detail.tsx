import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, type CiSystem } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { text } from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

/** Build the image, then scan it before it reaches the registry. */
function imageJob(ci: CiSystem): FileLine[] {
  const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
  const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))
  if (ci === 'github')
    return [
      ...plain(
        '  image:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v7',
        '      - run: docker build -t shop:${{ github.sha }} .',
      ),
      ...hl(
        '      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0',
        '        with:',
        '          image-ref: shop:${{ github.sha }}',
        '          severity: HIGH,CRITICAL',
        "          exit-code: '1'",
      ),
    ]
  return [
    ...plain('include:'),
    ...hl('  - template: Jobs/Container-Scanning.gitlab-ci.yml'),
    ...plain('', 'container_scanning:', '  variables:'),
    ...hl('    CS_IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA'),
  ]
}

/** Inspect pattern for chapter 2.6: good habits for images and the scan job. */
export function ContainersDetail({ lang }: DetailProps) {
  const ci = useCi()
  return (
    <div className="detail">
      <section className="detail-section">
        <h4 className="detail-label">{text.reflexes[lang]}</h4>
        <ol className="runbook">
          {text.reflexList[lang].split('|').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
      <section className="detail-section">
        <div className="detail-row">
          <h4>{text.inThePipeline[lang]}</h4>
          <Tabs label={t('ciSyntax', lang)} value={ci} options={ciOptions} onChange={ciStore.set} />
        </div>
        <div className="file-name">{pipelineFileName[ci]}</div>
        <CodeFile lines={imageJob(ci)} highlight="deploy" label={pipelineFileName[ci]} />
        {ci === 'github' && <p className="detail-text muted">{text.pinNote[lang]}</p>}
      </section>
    </div>
  )
}
