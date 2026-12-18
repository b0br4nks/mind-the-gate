import { useEffect, useState } from 'react'
import { chapters } from '../../chapters/registry'
import type { ChapterDef } from '../../chapters/types'
import { stacks } from '../../data/stacks'
import { lineVars, type Chapter, type MetroLine } from '../../data/network'
import { t, type Lang } from '../../i18n/strings'
import { useCompact } from '../../lib/media'
import { STACKS, stackStore, useStack } from '../../lib/prefs'
import { markDone, markSeen, useProgress } from '../../lib/progress'
import { navigate } from '../../lib/router'
import { Icon } from '../ui/Icon'
import { Tabs } from '../ui/Tabs'
import { StepCard } from './StepCard'
import { StepTimeline } from './StepTimeline'

type PanelTab = 'step' | 'detail' | 'objectives'

const stackOptions = STACKS.map((id) => ({ value: id, label: stacks[id].label }))

interface Props {
  lang: Lang
  line: MetroLine
  chapter: Chapter
  step: number
}

export function ChapterScreen({ lang, line, chapter, step }: Props) {
  const def = chapters[chapter.id]
  if (!def || !chapter.available) return <SoonScreen lang={lang} line={line} chapter={chapter} />
  return <ChapterPlayer key={chapter.id} lang={lang} line={line} chapter={chapter} def={def} step={step} />
}

function ChapterHead({ lang, line, chapter, def }: { lang: Lang; line: MetroLine; chapter: Chapter; def?: ChapterDef }) {
  const position = line.chapters.indexOf(chapter) + 1
  return (
    <header className="chapter-head">
      <div className="crumbs">
        <span className="line-pill">L{line.number}</span>
        <span>{line.name[lang]}</span>
        <span aria-hidden="true">/</span>
        <span>
          {t('station', lang)} {position} {t('of', lang)} {line.chapters.length}
        </span>
      </div>
      <div className="chapter-title-row">
        <h1>{chapter.title[lang]}</h1>
        {def && (
          <div className="chips">
            <span className="chip">
              <Icon name="clock" size={14} /> {def.minutes} {t('minutes', lang)}
            </span>
            <span className="chip">{t('beginner', lang)}</span>
            <span className="chip">
              <Icon name="steps" size={14} /> {def.steps.length} {t('steps', lang)}
            </span>
          </div>
        )}
      </div>
      {def && <p className="chapter-summary">{def.summary[lang]}</p>}
    </header>
  )
}

function ChapterPlayer({ lang, line, chapter, def, step }: Props & { def: ChapterDef }) {
  const compact = useCompact()
  const stack = useStack()
  const progress = useProgress()
  const index = Math.min(Math.max(step, 1), def.steps.length) - 1

  const [inspected, setInspected] = useState<string | null>(null)
  const [replayToken, setReplayToken] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tab, setTab] = useState<PanelTab>('step')

  // Reset per-step UI state when the step changes (derived during render).
  const [prevIndex, setPrevIndex] = useState(index)
  if (prevIndex !== index) {
    setPrevIndex(index)
    setInspected(null)
    setPaused(false)
    setTab('step')
  }

  useEffect(() => {
    markSeen(chapter.id, index)
  }, [chapter.id, index])

  const go = (i: number) => {
    if (i < 0 || i >= def.steps.length) return
    navigate({ lang, chapterId: chapter.id, step: i + 1 })
  }
  const replay = () => {
    setPaused(false)
    setReplayToken((n) => n + 1)
  }

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const el = e.target instanceof Element ? e.target : null
      if (el?.closest('input, textarea, select, [role="tab"], [contenteditable="true"]')) return
      if (e.key === 'ArrowRight') go(index + 1)
      else if (e.key === 'ArrowLeft') go(index - 1)
      else if (e.key === 'r' || e.key === 'R') replay()
      else if (e.key === ' ') {
        if (el?.closest('button, a, [role="button"]')) return
        e.preventDefault()
        setPaused((p) => !p)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const selected = inspected ?? def.defaultSelection?.(index) ?? null
  const seen = progress[chapter.id]?.seen ?? -1
  const activeTab: PanelTab = !compact && tab === 'step' ? 'detail' : tab
  const tabOptions = [
    ...(compact ? [{ value: 'step' as const, label: t('step', lang) }] : []),
    { value: 'detail' as const, label: t('detail', lang) },
    { value: 'objectives' as const, label: t('objectives', lang) },
  ]

  const { Stage, Detail } = def

  return (
    <>
      <main className="center" style={lineVars(line)}>
        <ChapterHead lang={lang} line={line} chapter={chapter} def={def} />
        <section className="stage-card">
          <div className="stage-toolbar">
            <span className="toolbar-label">{t('project', lang)}</span>
            <Tabs label={t('project', lang)} value={stack} options={stackOptions} onChange={stackStore.set} />
            <div className="toolbar-spacer" />
            <button className="btn btn-ghost" onClick={replay} title="R">
              <Icon name="replay" size={16} />
              <span className="btn-text">{t('replay', lang)}</span>
            </button>
            <button className="btn btn-ghost" onClick={() => setPaused((p) => !p)} aria-pressed={paused} title="Space">
              <Icon name={paused ? 'play' : 'pause'} size={16} />
              <span className="btn-text">{paused ? t('play', lang) : t('pause', lang)}</span>
            </button>
          </div>
          <div className="stage-body">
            <Stage
              lang={lang}
              stepIndex={index}
              replayToken={replayToken}
              paused={paused}
              inspected={inspected}
              onInspect={(id) => {
                setInspected(id)
                setTab('detail')
              }}
              onComplete={() => markDone(chapter.id)}
            />
          </div>
        </section>
        <StepTimeline lang={lang} steps={def.steps} index={index} onSelect={go} />
      </main>

      <aside className="panel" style={lineVars(line)}>
        {!compact && <StepCard lang={lang} steps={def.steps} index={index} onGo={go} />}
        <section className="panel-tabs">
          <Tabs
            label={chapter.title[lang]}
            value={activeTab}
            options={tabOptions}
            onChange={setTab}
            variant="underline"
            idPrefix="panel"
          />
          <div
            className="panel-tab-body"
            id="panel-panel"
            role="tabpanel"
            aria-labelledby={`panel-tab-${activeTab}`}
            tabIndex={-1}
          >
            {activeTab === 'step' && <StepCard lang={lang} steps={def.steps} index={index} onGo={go} />}
            {activeTab === 'detail' && <Detail lang={lang} stepIndex={index} selected={selected} />}
            {activeTab === 'objectives' && (
              <div className="objectives">
                <h3>{t('youWillLearn', lang)}</h3>
                <ul>
                  {def.objectives.map((o, i) => {
                    const covered = seen >= o.step
                    return (
                      <li key={i} className={covered ? 'is-covered' : ''}>
                        <span className="check" aria-hidden="true">
                          {covered && <Icon name="check" size={14} />}
                        </span>
                        <span>
                          {covered && <span className="visually-hidden">{t('seen', lang)} : </span>}
                          {o.text[lang]}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        </section>
      </aside>
    </>
  )
}

function SoonScreen({ lang, line, chapter }: { lang: Lang; line: MetroLine; chapter: Chapter }) {
  return (
    <main className="center center-wide" style={lineVars(line)}>
      <ChapterHead lang={lang} line={line} chapter={chapter} />
      <section className="stage-card soon-box">
        <svg viewBox="0 0 240 90" className="soon-art" aria-hidden="true">
          <line x1="10" y1="60" x2="230" y2="60" stroke="var(--track)" strokeWidth="8" strokeLinecap="round" />
          <circle cx="120" cy="60" r="13" fill="var(--station-fill)" stroke="var(--c)" strokeWidth="5" />
          <rect x="80" y="18" width="80" height="12" rx="3" fill="var(--warn)" />
          <rect x="86" y="30" width="6" height="30" fill="var(--warn)" />
          <rect x="148" y="30" width="6" height="30" fill="var(--warn)" />
        </svg>
        <h2>{t('soonTitle', lang)}</h2>
        <p>{chapter.pitch[lang]}</p>
        <p className="muted">{t('soonText', lang)}</p>
        <a className="btn primary" href={`#/${lang}`}>
          <Icon name="map" size={16} />
          {t('backToMap', lang)}
        </a>
      </section>
    </main>
  )
}
