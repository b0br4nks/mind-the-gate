import { useStack } from '../../lib/prefs'
import { stations } from '../what-is-a-pipeline/content'
import type { DetailProps } from '../types'
import { text } from './content'
import { breakStacks } from './stacks'

/** Inspect pattern for chapter 1.5: what each station printed in the failing run, and the method. */
export function WhenItBreaksDetail({ lang, selected }: DetailProps) {
  const stack = useStack()
  const station = stations.find((s) => s.key === selected) ?? null
  const lines = station ? breakStacks[stack].failing.filter((e) => e.station === station.key) : []

  return (
    <div className="detail">
      {station ? (
        <>
          <header className="detail-head">
            <span className="detail-dot" aria-hidden="true" />
            <h3>{station.name[lang]}</h3>
            <span className="detail-role">{station.role[lang]}</span>
          </header>
          <section className="detail-section">
            <h4 className="detail-label">{text.linesInRun[lang]}</h4>
            {lines.length ? (
              <pre className="code">
                {lines.map((e, i) => (
                  <span key={i} className={`log-${e.tone ?? 'muted'}`}>
                    {e.text}
                    {'\n'}
                  </span>
                ))}
              </pre>
            ) : (
              <p className="detail-note">{text.notReached[lang]}</p>
            )}
          </section>
        </>
      ) : (
        <p className="detail-text">{text.inspectHint[lang]}</p>
      )}
      <section className="detail-section">
        <h4 className="detail-label">{text.method[lang]}</h4>
        <ol className="runbook">
          {text.methodSteps[lang].split('|').map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>
    </div>
  )
}
