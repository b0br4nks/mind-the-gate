import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, useStack, type CiSystem, type Stack } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { parentsOf, pkgOf, pkgs, text, type PkgId } from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

const scanCommand: Record<Stack, string[]> = {
  node: ['npm ci', 'npm audit --audit-level=high'],
  python: ['pip install pip-audit', 'pip-audit -r requirements.txt'],
  go: ['go run golang.org/x/vuln/cmd/govulncheck@latest ./...'],
}

const setup: Record<Stack, { action: string; image: string }> = {
  node: { action: 'actions/setup-node@v7', image: 'node:24' },
  python: { action: 'actions/setup-python@v7', image: 'python:3.14' },
  go: { action: 'actions/setup-go@v7', image: 'golang:1.26' },
}

/** The SCA job, in both CI syntaxes. */
function scaJob(ci: CiSystem, stack: Stack): FileLine[] {
  const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
  const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))
  if (ci === 'github')
    return [
      ...plain('  sca:', '    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/checkout@v7', `      - uses: ${setup[stack].action}`),
      ...hl(...scanCommand[stack].map((c) => `      - run: ${c}`)),
    ]
  return [...plain('sca:', `  image: ${setup[stack].image}`, '  script:'), ...hl(...scanCommand[stack].map((c) => `    - ${c}`))]
}

const isPkg = (id: string | null): id is PkgId => !!id && pkgs.some((p) => p.id === id)

/** Inspect pattern for chapter 2.5: a package, who pulls it in, and the scan job. */
export function DependenciesDetail({ lang, selected }: DetailProps) {
  const ci = useCi()
  const stack = useStack()
  const pkg = isPkg(selected) ? pkgOf(selected) : null

  return (
    <div className="detail">
      {pkg ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{pkg.id}</h3>
            <span className="detail-role">{pkg.version}</span>
          </header>
          <p className="detail-text">
            {pkg.role[lang]}
            {pkg.depth > 0 && ` · ${pkg.depth === 1 ? text.direct[lang] : text.transitive[lang]}`}
            {pkg.dev && ` · ${text.devOnly[lang]}`}
          </p>
          {pkg.depth > 0 && (
            <section className="detail-section">
              <h4 className="detail-label">{text.pulledBy[lang]}</h4>
              <p className="detail-text">
                {pkg.depth === 1 ? text.youDeclare[lang] : parentsOf(pkg.id).join(', ')}
              </p>
            </section>
          )}
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.reach[lang]}</h4>
        <p className="detail-text">{text.reachText[lang]}</p>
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
        <CodeFile lines={scaJob(ci, stack)} highlight="deploy" label={pipelineFileName[ci]} />
      </section>
    </div>
  )
}
