import { useState } from 'react'
import { allChapters, lineVars, network } from '../../data/network'
import { t, type Lang } from '../../i18n/strings'
import { useProgress } from '../../lib/progress'
import { buildHash } from '../../lib/router'
import { Icon } from '../ui/Icon'

interface Props {
  lang: Lang
  currentId: string | null
  onClose?: () => void
}

/** Left rail: the line diagram you see above the doors in a metro car. */
export function LineRail({ lang, currentId, onClose }: Props) {
  const progress = useProgress()
  const [toggled, setToggled] = useState<Record<number, boolean>>({})
  const done = allChapters.filter((c) => progress[c.id]?.done).length

  return (
    <nav className="rail" aria-label={t('mapTitle', lang)}>
      <div className="rail-top">
        <a className={`rail-home${currentId ? '' : ' is-current'}`} href={buildHash({ lang })}>
          <Icon name="map" />
          {t('backToMap', lang)}
        </a>
        {onClose && (
          <button className="icon-button rail-close" onClick={onClose} aria-label={t('closeMenu', lang)}>
            <Icon name="close" />
          </button>
        )}
      </div>

      <div className="rail-lines">
        {network.map((line) => {
          const hasCurrent = line.chapters.some((c) => c.id === currentId)
          const open = toggled[line.number] ?? (hasCurrent || (!currentId && line.number === 1))
          const lineDone = line.chapters.filter((c) => progress[c.id]?.done).length
          const listId = `rail-line-${line.number}`
          return (
            <section key={line.number} className="rail-line" style={lineVars(line)}>
              <button
                className="rail-line-head"
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setToggled({ ...toggled, [line.number]: !open })}
              >
                <span className="line-pill">L{line.number}</span>
                <span className="rail-line-name">{line.name[lang]}</span>
                <span className="rail-count">
                  {lineDone}/{line.chapters.length}
                </span>
                <span className={`rail-chevron${open ? ' open' : ''}`}>
                  <Icon name="down" size={16} />
                </span>
              </button>
              <div className={`rail-collapse${open ? ' open' : ''}`}>
                <ol id={listId} className="rail-stations" inert={!open}>
                  {line.chapters.map((chapter) => {
                    const current = chapter.id === currentId
                    const isDone = progress[chapter.id]?.done
                    const cls = `rail-station${current ? ' is-current' : ''}${isDone ? ' is-done' : ''}${chapter.available ? '' : ' is-soon'}`
                    const content = (
                      <>
                        <span className="rail-dot" aria-hidden="true" />
                        <span className="rail-num">{chapter.id.replace('-', '.')}</span>
                        <span className="rail-title">
                          {chapter.title[lang]}
                          {!chapter.available && <span className="visually-hidden"> ({t('soon', lang)})</span>}
                        </span>
                      </>
                    )
                    return (
                      <li key={chapter.id}>
                        {chapter.available ? (
                          <a
                            className={cls}
                            href={buildHash({ lang, chapterId: chapter.id })}
                            aria-current={current ? 'page' : undefined}
                          >
                            {content}
                          </a>
                        ) : (
                          <span className={cls} aria-disabled="true" title={t('soon', lang)}>
                            {content}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </div>
            </section>
          )
        })}
      </div>

      <div className="rail-progress">
        <div className="rail-progress-row">
          <span>{t('progress', lang)}</span>
          <span className="tabular">
            {done} / {allChapters.length}
          </span>
        </div>
        <div className="progress-bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${done / allChapters.length})` }} />
        </div>
      </div>
    </nav>
  )
}
