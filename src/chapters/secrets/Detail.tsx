import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, useStack, type CiSystem } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { historyOf, text } from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

/** How a job receives the secret without it ever being written in the repository. */
function secretJob(ci: CiSystem): FileLine[] {
  const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
  const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))
  if (ci === 'github')
    return [
      ...plain('  migrate:', '    runs-on: ubuntu-latest', '    steps:', '      - run: ./scripts/migrate.sh'),
      ...hl('        env:', '          DB_PASSWORD: ${{ secrets.DB_PASSWORD }}'),
    ]
  return [
    ...plain('migrate:', '  script:', '    - ./scripts/migrate.sh'),
    ...hl('# DB_PASSWORD: CI/CD variable of the project,', '# marked "masked" and "protected"'),
    ...plain('', 'include:'),
    ...hl('  - template: Jobs/Secret-Detection.gitlab-ci.yml'),
  ]
}

const preCommit: FileLine[] = [
  { text: 'repos:' },
  { text: '  - repo: https://github.com/gitleaks/gitleaks', station: 'deploy' },
  { text: '    rev: v8.30.1' },
  { text: '    hooks:' },
  { text: '      - id: gitleaks', station: 'deploy' },
]

/** Inspect pattern for chapter 2.3: what a commit holds, what to do after a leak, and where the secret should live. */
export function SecretsDetail({ lang, selected }: DetailProps) {
  const ci = useCi()
  const stack = useStack()
  const commit = historyOf(stack).find((c) => c.id === selected) ?? null

  return (
    <div className="detail">
      {commit ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{commit.id}</h3>
            <span className="detail-role">{commit.message}</span>
          </header>
          <p className="detail-text">{commit.leaks ? text.stillThere[lang] : text.noLeakHere[lang]}</p>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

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
        <CodeFile lines={secretJob(ci)} highlight="deploy" label={pipelineFileName[ci]} />
        <div className="file-name">.pre-commit-config.yaml</div>
        <CodeFile lines={preCommit} highlight="deploy" label=".pre-commit-config.yaml" />
      </section>
    </div>
  )
}
