import { CodeFile } from '../../components/ui/Code'
import { Tabs } from '../../components/ui/Tabs'
import { ciLabel, pipelineFileName, type FileLine } from '../../data/stacks'
import { t } from '../../i18n/strings'
import { CI_SYSTEMS, ciStore, useCi, type CiSystem } from '../../lib/prefs'
import type { DetailProps } from '../types'
import { CONFIG_KEYS, envs, text, type EnvKey } from './content'

const ciOptions = CI_SYSTEMS.map((id) => ({ value: id, label: ciLabel[id] }))

/** A deploy job for one environment. Highlighted lines are where the environment and its settings come in. */
function deployJob(ci: CiSystem, env: EnvKey): FileLine[] {
  const hl = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t, station: 'deploy' }))
  const plain = (...texts: string[]): FileLine[] => texts.map((t) => ({ text: t }))
  const prev = env === 'prod' ? 'deploy-staging' : env === 'staging' ? 'deploy-dev' : 'build'
  if (ci === 'github')
    return [
      ...plain(`  deploy-${env}:`, `    needs: ${prev}`),
      ...hl(`    environment: ${env === 'prod' ? 'production' : env}`),
      ...plain('    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/download-artifact@v8', '        with:', '          name: shop', '      - run: ./deploy.sh shop-1.4.3.tgz'),
      ...hl(
        '        env:',
        '          # resolved from this environment',
        '          DATABASE_URL: ${{ secrets.DATABASE_URL }}',
        '          LOG_LEVEL: ${{ vars.LOG_LEVEL }}',
      ),
    ]
  return [
    ...plain(`deploy-${env}:`, `  stage: ${env}`),
    ...hl(`  environment: ${env === 'prod' ? 'production' : env}`),
    ...plain('  script:', '    - ./deploy.sh shop-1.4.3.tgz', ''),
    ...hl(
      '# DATABASE_URL and LOG_LEVEL are CI/CD variables',
      `# scoped to the "${env === 'prod' ? 'production' : env}" environment`,
    ),
  ]
}

/** Inspect pattern for chapter 1.6: what an environment is for, its settings, and how a deploy job targets it. */
export function EnvironmentsDetail({ lang, selected }: DetailProps) {
  const ci = useCi()
  const env = envs.find((e) => e.key === selected) ?? null
  const isBuild = selected === 'build'

  return (
    <div className="detail">
      {env || isBuild ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{env ? env.name[lang] : text.build[lang]}</h3>
            {env && <span className="detail-role">{env.role[lang]}</span>}
          </header>
          <p className="detail-text">{env ? env.detail[lang] : text.buildDetail[lang]}</p>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}

      <section className="detail-section">
        <h4 className="detail-label">{text.config[lang]}</h4>
        <table className="who-table env-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">{text.config[lang]}</span>
              </th>
              {envs.map((e) => (
                <th key={e.key} scope="col" className={e.key === env?.key ? 'is-mode' : ''}>
                  {e.name[lang]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONFIG_KEYS.map((k) => (
              <tr key={k}>
                <th scope="row">
                  <code>{k}</code>
                </th>
                {envs.map((e) => (
                  <td key={e.key} className={e.key === env?.key ? 'is-mode' : ''}>
                    <code>{k === 'DATABASE_URL' ? e.config[k].split('/')[2] : e.config[k]}</code>
                  </td>
                ))}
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
        <div className="file-name">{pipelineFileName[ci]}</div>
        <CodeFile
          lines={deployJob(ci, env?.key ?? 'staging')}
          highlight="deploy"
          label={`${pipelineFileName[ci]} (${env ? env.name[lang] : 'staging'})`}
        />
      </section>
    </div>
  )
}
