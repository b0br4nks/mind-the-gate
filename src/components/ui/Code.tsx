import { useEffect, useRef, type ReactNode } from 'react'
import type { FileLine, LogLine } from '../../data/stacks'
import { prefersReducedMotion } from '../../lib/media'

const YAML_KEY = /^(\s*(?:- )?)([A-Za-z_$][\w.-]*)(:)(.*)$/

/** Minimal YAML coloring: keys and comments. Enough to make a file scannable. */
function yaml(text: string): ReactNode {
  if (text.trimStart().startsWith('#')) return <span className="tok-comment">{text}</span>
  const m = YAML_KEY.exec(text)
  if (!m) return text
  return (
    <>
      {m[1]}
      <span className="tok-key">{m[2]}</span>
      {m[3]}
      <span className="tok-value">{m[4]}</span>
    </>
  )
}

/** A pipeline file with the lines of one part highlighted and scrolled into view. */
export function CodeFile({
  lines,
  highlight,
  label,
}: {
  lines: FileLine[]
  highlight: string | null
  label: string
}) {
  const box = useRef<HTMLPreElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const first = el.querySelector<HTMLElement>('.code-line.hl')
    const top = first ? Math.max(first.offsetTop - 16, 0) : 0
    el.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [highlight, lines])

  return (
    <pre ref={box} className="code code-file" tabIndex={0} aria-label={label}>
      {lines.map((line, i) => (
        <span key={i} className={`code-line${highlight && line.station === highlight ? ' hl' : ''}`}>
          {yaml(line.text)}
          {'\n'}
        </span>
      ))}
    </pre>
  )
}

/** Shell commands followed by their output. */
export function CommandBlock({ commands, output }: { commands: string[]; output?: LogLine[] }) {
  return (
    <pre className="code">
      {commands.map((c) => (
        <span key={c} className="log-cmd">
          <span className="log-prompt">$ </span>
          {c}
          {'\n'}
        </span>
      ))}
      {output?.map((line, i) => (
        <span key={i} className={`log-${line.tone ?? 'muted'}`}>
          {line.text}
          {'\n'}
        </span>
      ))}
    </pre>
  )
}
