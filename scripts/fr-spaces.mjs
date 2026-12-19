// French typography: a non-breaking space (U+00A0) goes before : ; ! ? and
// inside « », and after a number before %, h or a group of three digits, so none of
// them wraps onto its own line.
// Rewrites every string literal that follows a `fr:` key. Idempotent.
// Usage: node scripts/fr-spaces.mjs [--check]
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const check = process.argv.includes('--check')
const NBSP = ' '

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return files(p)
    return /\.tsx?$/.test(name) ? [p] : []
  })
}

function fixText(s) {
  return s
    .replace(/ ([:;!?»])/g, `${NBSP}$1`)
    .replace(/« /g, `«${NBSP}`)
    .replace(/(\d) (?=%|h\b|\d{3}\b)/g, `$1${NBSP}`)
}

// `fr:` then a quoted string ('...', "..." or `...`), escapes respected.
const FR = /(\bfr:\s*)(['"`])((?:\\[\s\S]|(?!\2)[^\\])*)\2/g

let changed = 0
for (const file of files('src')) {
  const src = readFileSync(file, 'utf8')
  const out = src.replace(FR, (_m, head, q, body) => head + q + fixText(body) + q)
  if (out !== src) {
    changed++
    if (check) console.log(`needs fixing: ${file}`)
    else writeFileSync(file, out)
  }
}
console.log(check ? `${changed} file(s) need fixing` : `${changed} file(s) updated`)
if (check && changed) process.exit(1)
