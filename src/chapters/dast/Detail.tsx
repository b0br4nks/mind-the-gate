import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, type CiSystem } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { checkName, checkReads, CHECKS, rulesFile, text, type CheckKey } from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))

/** The DAST job, after the deployment to staging. */
function dastJob(ci: CiSystem): FileLine[] {
  if (ci === 'github')
    return [
      ...plain('  dast:', '    needs: deploy-staging', '    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/checkout@v7'),
      ...hl(
        '      - uses: zaproxy/action-baseline@de8ad967d3548d44ef623df22cf95c3b0baf8b25 # v0.15.0',
        '        with:',
        '          target: https://staging.shop.example',
        '          rules_file_name: .zap/rules.tsv',
      ),
    ]
  return [
    ...plain(
      "# GitLab's own DAST analyzer needs the Ultimate tier.",
      "# ZAP's image works on every tier.",
      'dast:',
      '  stage: dast',
      '  needs: [deploy-staging]',
      '  image: ghcr.io/zaproxy/zaproxy:stable',
      '  script:',
      '    - mkdir -p /zap/wrk && cp .zap/rules.tsv /zap/wrk/',
    ),
    ...hl('    - zap-baseline.py -t $STAGING_URL -c rules.tsv'),
  ]
}

const rulesLines: FileLine[] = rulesFile.map((l) => ({ text: l.replace(/\t/g, '  '), station: l.includes('FAIL') ? 'deploy' : undefined }))

type PipelineKey = 'build' | 'staging' | 'dast' | 'prod'
const isCheck = (id: string | null): id is CheckKey => !!id && (CHECKS as string[]).includes(id)
const isPipeline = (id: string | null): id is PipelineKey => !!id && ['build', 'staging', 'dast', 'prod'].includes(id)

/** Inspect pattern for chapter 2.8: a station, where DAST runs, the rules file and the job. */
export function DastDetail({ lang, selected }: DetailProps) {
  const ci = useCi()

  let head = null
  if (isCheck(selected))
    head = (
      <>
        <header className="detail-head">
          <span className="detail-dot" aria-hidden="true" />
          <h3>{checkName[selected][lang]}</h3>
        </header>
        <p className="detail-text">{checkReads[selected][lang]}</p>
      </>
    )
  else if (isPipeline(selected))
    head = (
      <>
        <header className="detail-head">
          <span className="detail-dot" aria-hidden="true" />
          <h3>{text[selected][lang]}</h3>
        </header>
        <p className="detail-text">{text.stationRole[selected][lang]}</p>
      </>
    )

  return (
    <div className="detail">
      {head ?? <p className="detail-text">{text.inspectHint[lang]}</p>}
      <section className="detail-section">
        <h4 className="detail-label">{text.where[lang]}</h4>
        <p className="detail-text">{text.whereText[lang]}</p>
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.rulesTitle[lang]}</h4>
        <p className="detail-text">{text.rulesText[lang]}</p>
        <div className="file-name">.zap/rules.tsv</div>
        <CodeFile lines={rulesLines} highlight="deploy" label=".zap/rules.tsv" />
      </section>
      <section className="detail-section">
        <div className="detail-row">
          <h4>{text.inThePipeline[lang]}</h4>
          <Tabs label={t('ciSyntax', lang)} value={ci} options={ciOptions} onChange={ciStore.set} />
        </div>
        <div className="file-name">{pipelineFileName[ci]}</div>
        <CodeFile lines={dastJob(ci)} highlight="deploy" label={pipelineFileName[ci]} />
      </section>
    </div>
  )
}
