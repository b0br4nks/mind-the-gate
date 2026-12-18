import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, type CiSystem } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { doorText, resources, rules, text, type ResKey } from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))

/** The IaC scan job, run on every change to infra/. */
function scanJob(ci: CiSystem): FileLine[] {
  if (ci === 'github')
    return [
      ...plain('  iac-scan:', '    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/checkout@v7'),
      ...hl('      - run: pipx run checkov -d infra --framework terraform'),
    ]
  return [
    ...plain('# GitLab job based on KICS', 'include:'),
    ...hl('  - template: Jobs/SAST-IaC.gitlab-ci.yml'),
    ...plain('', '# or Checkov, which fails the job on a finding', 'checkov:', '  image: python:3.14', '  script:', '    - pip install checkov'),
    ...hl('    - checkov -d infra --framework terraform'),
  ]
}

/** A scheduled job that compares the cloud with the code every morning. */
function driftJob(ci: CiSystem): FileLine[] {
  if (ci === 'github')
    return [
      ...plain(
        'on:',
        '  schedule:',
        "    - cron: '0 6 * * *'",
        'jobs:',
        '  drift:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v7',
        '      - uses: hashicorp/setup-terraform@v4',
        '      - run: terraform init',
      ),
      ...hl('      - run: terraform plan -detailed-exitcode'),
    ]
  return [
    ...plain(
      'drift:',
      '  image:',
      '    name: hashicorp/terraform:1.17',
      '    entrypoint: [""]',
      '  rules:',
      '    - if: $CI_PIPELINE_SOURCE == "schedule"',
      '  script:',
      '    - terraform init',
    ),
    ...hl('    - terraform plan -detailed-exitcode'),
  ]
}

const isRes = (id: string | null): id is ResKey => !!id && resources.some((r) => r.key === id)

/** Inspect pattern for chapter 2.7: a resource, its door to the internet, the scanner rule and the jobs. */
export function IacDetail({ lang, selected }: DetailProps) {
  const ci = useCi()
  const res = isRes(selected) ? resources.find((r) => r.key === selected)! : null
  const rule = res && res.knob in rules ? rules[res.knob as keyof typeof rules] : null

  return (
    <div className="detail">
      {res ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{res.name[lang]}</h3>
            <span className="detail-role">{res.role[lang]}</span>
          </header>
          <p className="detail-text">
            <code>{res.address}</code>
          </p>
          <section className="detail-section">
            <h4 className="detail-label">{text.door[lang]}</h4>
            <p className="detail-text">{doorText[res.key][lang]}</p>
          </section>
          {(rule || res.key === 'assets') && (
            <section className="detail-section">
              <h4 className="detail-label">{text.rule[lang]}</h4>
              <p className="detail-text">
                <code>{rule?.id ?? rules.invoices.id}</code> {rule?.title ?? rules.invoices.title}
              </p>
            </section>
          )}
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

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
        <CodeFile lines={scanJob(ci)} highlight="deploy" label={pipelineFileName[ci]} />
      </section>
      <section className="detail-section">
        <h4 className="detail-label">{text.driftTitle[lang]}</h4>
        <p className="detail-text">{text.driftText[lang]}</p>
        <CodeFile lines={driftJob(ci)} highlight="deploy" label={pipelineFileName[ci]} />
      </section>
    </div>
  )
}
