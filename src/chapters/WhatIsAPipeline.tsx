import { useEffect, useRef, useState } from 'react'
import type { Lang, Localized } from '../i18n/strings'
import { t } from '../i18n/strings'
import { navigate } from '../lib/router'

interface Station {
  key: string
  name: Localized
  role: Localized
  detail: Localized
  command: string
}

const stations: Station[] = [
  {
    key: 'trigger',
    name: { fr: 'Déclencheur', en: 'Trigger' },
    role: { fr: 'git push', en: 'git push' },
    detail: {
      fr: "Un événement démarre le pipeline : un push, une pull request, un tag, ou un horaire. Sans déclencheur, rien ne roule.",
      en: 'An event starts the pipeline: a push, a pull request, a tag, or a schedule. No trigger, no ride.',
    },
    command: 'git push origin main',
  },
  {
    key: 'build',
    name: { fr: 'Build', en: 'Build' },
    role: { fr: 'compiler', en: 'compile' },
    detail: {
      fr: "Une machine neuve et jetable, le runner, récupère le code, installe les dépendances et construit l'application.",
      en: 'A fresh, disposable machine called a runner checks out the code, installs dependencies and builds the app.',
    },
    command: 'npm ci\nnpm run build',
  },
  {
    key: 'test',
    name: { fr: 'Tests', en: 'Tests' },
    role: { fr: 'vérifier', en: 'verify' },
    detail: {
      fr: "Les tests automatiques vérifient que tout marche encore. Un seul échec et la rame s'arrête ici.",
      en: 'Automated tests check that everything still works. A single failure and the train stops here.',
    },
    command: 'npm test',
  },
  {
    key: 'artifact',
    name: { fr: 'Artefact', en: 'Artifact' },
    role: { fr: 'emballer', en: 'package' },
    detail: {
      fr: "Le résultat du build est emballé et versionné : un fichier, une archive ou une image de conteneur. C'est lui qui voyage, pas le code source.",
      en: 'The build output is packaged and versioned: a file, an archive or a container image. That is what travels on, not the source code.',
    },
    command: 'tar -czf app-v1.4.2.tgz dist/',
  },
  {
    key: 'deploy',
    name: { fr: 'Déploiement', en: 'Deploy' },
    role: { fr: 'livrer', en: 'ship' },
    detail: {
      fr: "L'artefact est installé sur les serveurs. Les utilisateurs voient la nouvelle version. Terminus : la prod.",
      en: 'The artifact is installed on the servers. Users get the new version. Last stop: production.',
    },
    command: './deploy.sh app-v1.4.2.tgz --env production',
  },
]

interface Step {
  title: Localized
  text: Localized
  /** Station index the train sits at; -1 = depot. */
  at: number
}

const steps: Step[] = [
  {
    title: { fr: 'Une ligne de métro pour votre code', en: 'A metro line for your code' },
    text: {
      fr: "Un pipeline est une suite d'étapes automatiques que votre code traverse, de votre ordinateur jusqu'aux utilisateurs. Votre commit est la rame. Elle attend au dépôt.",
      en: 'A pipeline is a series of automatic steps your code goes through, from your laptop to your users. Your commit is the train. It is waiting at the depot.',
    },
    at: -1,
  },
  ...stations.map((s, i) => ({ title: s.name, text: s.detail, at: i })),
  {
    title: { fr: 'À vous de conduire', en: 'Your turn to drive' },
    text: {
      fr: 'Lancez le pipeline. Puis cassez un test et relancez : regardez où la rame s’arrête, et pourquoi c’est une bonne nouvelle.',
      en: 'Run the pipeline. Then break a test and run it again: see where the train stops, and why that is good news.',
    },
    at: -1,
  },
]

const X = [130, 290, 450, 610, 770]
const DEPOT_X = 40
const TRACK_Y = 96

type SimState = 'idle' | 'running' | 'passed' | 'blocked'

export function WhatIsAPipeline({ lang, step }: { lang: Lang; step: number }) {
  const index = Math.min(Math.max(step, 1), steps.length) - 1
  const current = steps[index]
  const isPlayground = index === steps.length - 1

  const [inspected, setInspected] = useState<number | null>(null)
  const [breakTest, setBreakTest] = useState(false)
  const [simAt, setSimAt] = useState(-1)
  const [sim, setSim] = useState<SimState>('idle')
  const timer = useRef<number | undefined>(undefined)

  // Reset the local state when the step changes (derived during render, not in an effect).
  const [prevIndex, setPrevIndex] = useState(index)
  if (prevIndex !== index) {
    setPrevIndex(index)
    setInspected(null)
    setSim('idle')
    setSimAt(-1)
  }

  useEffect(() => {
    window.clearTimeout(timer.current)
  }, [index])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const go = (n: number) => navigate({ lang, chapterId: '1-2', step: n })

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight' && index < steps.length - 1) go(index + 2)
      if (e.key === 'ArrowLeft' && index > 0) go(index)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const run = () => {
    window.clearTimeout(timer.current)
    setSim('running')
    setSimAt(-1)
    const advance = (next: number) => {
      timer.current = window.setTimeout(() => {
        setSimAt(next)
        if (breakTest && next === 2) {
          setSim('blocked')
          return
        }
        if (next === stations.length - 1) {
          setSim('passed')
          return
        }
        advance(next + 1)
      }, 750)
    }
    advance(0)
  }

  const trainAt = isPlayground ? simAt : current.at
  // When blocked, the train halts just before the gate instead of on the station.
  const trainX =
    trainAt < 0 ? DEPOT_X : isPlayground && sim === 'blocked' ? X[trainAt] - 72 : X[trainAt]
  const blockedHere = (i: number) => isPlayground && sim === 'blocked' && i === 2
  const reached = (i: number) => trainAt >= i

  const detailIndex = inspected ?? (current.at >= 0 && !isPlayground ? current.at : null)
  const detail = detailIndex === null ? null : stations[detailIndex]

  return (
    <>
      <div className="card stage">
        <svg viewBox="0 0 900 190" role="img" aria-label={current.title[lang]}>
          <line x1="16" y1={TRACK_Y} x2="884" y2={TRACK_Y} stroke="var(--track)" strokeWidth="10" strokeLinecap="round" />
          <line
            x1="16"
            y1={TRACK_Y}
            x2={trainX}
            y2={TRACK_Y}
            stroke="var(--line-1)"
            strokeWidth="10"
            strokeLinecap="round"
            style={{ transition: 'all 0.7s cubic-bezier(0.65, 0, 0.35, 1)' }}
          />
          <text x={DEPOT_X} y={TRACK_Y + 46} textAnchor="middle" fontSize="13" fill="var(--text-muted)">
            {lang === 'fr' ? 'dépôt' : 'depot'}
          </text>
          <g>
            <rect x="836" y={TRACK_Y - 20} width="56" height="40" rx="20" fill="var(--text)" />
            <text x="864" y={TRACK_Y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--bg)">
              PROD
            </text>
          </g>

          {stations.map((s, i) => {
            const active = reached(i)
            const blocked = blockedHere(i)
            const stroke = blocked ? 'var(--block)' : active ? 'var(--line-1)' : 'var(--track)'
            return (
              <g
                key={s.key}
                className="station"
                role="button"
                tabIndex={0}
                aria-label={s.name[lang]}
                onClick={() => setInspected(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setInspected(i)
                  }
                }}
              >
                {blocked && (
                  <g>
                    <rect x={X[i] - 30} y={TRACK_Y - 52} width="6" height="64" rx="2" fill="var(--block)" />
                    <rect x={X[i] + 24} y={TRACK_Y - 52} width="6" height="64" rx="2" fill="var(--block)" />
                    <rect x={X[i] - 30} y={TRACK_Y - 56} width="60" height="10" rx="3" fill="var(--block)" />
                  </g>
                )}
                <circle className="ring" cx={X[i]} cy={TRACK_Y} r="14" fill="var(--station-fill)" stroke={stroke} strokeWidth="5" />
                <text x={X[i]} y={TRACK_Y + 46} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--text)">
                  {s.name[lang]}
                </text>
                <text x={X[i]} y={TRACK_Y + 66} textAnchor="middle" fontSize="13" fill="var(--text-muted)">
                  {s.role[lang]}
                </text>
              </g>
            )
          })}

          <g className="train" style={{ transform: `translateX(${trainX}px)` }}>
            <rect x="-30" y={TRACK_Y - 44} width="60" height="28" rx="9" fill={sim === 'blocked' ? 'var(--block)' : 'var(--line-1)'} />
            <rect x="-22" y={TRACK_Y - 38} width="12" height="10" rx="2" fill="var(--station-fill)" />
            <rect x="-6" y={TRACK_Y - 38} width="12" height="10" rx="2" fill="var(--station-fill)" />
            <rect x="10" y={TRACK_Y - 38} width="12" height="10" rx="2" fill="var(--station-fill)" />
            <text x="0" y={TRACK_Y - 52} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">
              a1b2c3d
            </text>
          </g>
        </svg>
      </div>

      <div className="card narration">
        <div>
          <h2>{current.title[lang]}</h2>
          <p>{current.text[lang]}</p>
        </div>
        <div className="step-controls">
          <button className="btn" onClick={() => go(index)} disabled={index === 0}>
            {t('previous', lang)}
          </button>
          <span className="step-count">
            {index + 1} / {steps.length}
          </span>
          <button className="btn primary" onClick={() => go(index + 2)} disabled={index === steps.length - 1}>
            {t('next', lang)}
          </button>
        </div>
      </div>

      {isPlayground && (
        <div className="card narration">
          <div>
            <div className="actions">
              <button className="btn primary" onClick={run} disabled={sim === 'running'}>
                {lang === 'fr' ? 'Lancer le pipeline' : 'Run the pipeline'}
              </button>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={breakTest}
                  disabled={sim === 'running'}
                  onChange={(e) => {
                    setBreakTest(e.target.checked)
                    setSim('idle')
                    setSimAt(-1)
                  }}
                />
                {lang === 'fr' ? 'Casser un test' : 'Break a test'}
              </label>
            </div>
            {sim === 'passed' && (
              <p className="hint">
                <span className="status pass">{lang === 'fr' ? 'Arrivé en prod.' : 'Reached production.'}</span>{' '}
                {lang === 'fr'
                  ? 'Toutes les étapes sont passées, sans intervention humaine.'
                  : 'Every step passed, with no human involved.'}
              </p>
            )}
            {sim === 'blocked' && (
              <p className="hint">
                <span className="status block">{lang === 'fr' ? 'Arrêt à la station Tests.' : 'Stopped at Tests.'}</span>{' '}
                {lang === 'fr'
                  ? "Le bug n'atteindra jamais les utilisateurs. Un pipeline qui s'arrête est un pipeline qui vous protège."
                  : 'The bug will never reach users. A pipeline that stops is a pipeline that protects you.'}
              </p>
            )}
          </div>
        </div>
      )}

      {detail && (
        <div className="card inspect">
          <h3>{detail.name[lang]}</h3>
          <p>{detail.detail[lang]}</p>
          <code>{detail.command}</code>
        </div>
      )}
      {!detail && (
        <p className="hint">
          {lang === 'fr'
            ? 'Astuce : cliquez une station pour voir ce qui s’y passe. Flèches du clavier pour avancer.'
            : 'Tip: click a station to see what happens there. Use arrow keys to move through steps.'}
        </p>
      )}
    </>
  )
}
