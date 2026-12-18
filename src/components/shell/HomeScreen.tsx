import { useState } from 'react'
import { allChapters, findChapter, firstAvailable, lineVars, network } from '../../data/network'
import { t, type Lang } from '../../i18n/strings'
import { useCompact } from '../../lib/media'
import { buildHash } from '../../lib/router'
import { MetroMap } from '../MetroMap'
import { Icon } from '../ui/Icon'

/** Home: welcome band with a live station preview, and the network map filling the rest. */
export function HomeScreen({ lang }: { lang: Lang }) {
  const compact = useCompact()
  const [previewId, setPreviewId] = useState<string | null>(null)
  const preview = previewId ? findChapter(previewId) : null
  const openCount = allChapters.filter((c) => c.available).length

  return (
    <main className="center center-wide home">
      <section className="welcome">
        <div className="welcome-text">
          <div className="eyebrow">{t('tagline', lang)}</div>
          <h1>{t('heroTitle', lang)}</h1>
          <p className="welcome-lead">{t('heroText', lang)}</p>
          <a className="btn primary" href={buildHash({ lang, chapterId: firstAvailable.id })}>
            {t('start', lang)}
            <Icon name="right" size={16} />
          </a>
        </div>
        <div className="preview" aria-live="polite">
          {preview ? (
            <div className="preview-card" style={lineVars(preview.line)} key={preview.chapter.id}>
              <div className="crumbs">
                <span className="line-pill">L{preview.line.number}</span>
                <span>{preview.line.name[lang]}</span>
              </div>
              <h2>
                <span className="preview-num">{preview.chapter.id.replace('-', '.')}</span> {preview.chapter.title[lang]}
              </h2>
              <p>{preview.chapter.pitch[lang]}</p>
              <span className={`chip ${preview.chapter.available ? 'chip-pass' : ''}`}>
                {preview.chapter.available ? t('open', lang) : t('soon', lang)}
              </span>
            </div>
          ) : (
            <div className="preview-card is-empty">
              <div className="preview-stats">
                <span>
                  <strong>{network.length}</strong> {t('lines', lang)}
                </span>
                <span>
                  <strong>{allChapters.length}</strong> {t('stations', lang)}
                </span>
                <span>
                  <strong>{openCount}</strong> {t('openNow', lang)}
                </span>
              </div>
              <p className="muted">{t('mapHint', lang)}</p>
            </div>
          )}
        </div>
      </section>
      <section className="map-card" aria-label={t('mapTitle', lang)}>
        <MetroMap lang={lang} orientation={compact ? 'vertical' : 'horizontal'} onPreview={setPreviewId} />
      </section>
      <p className="home-footer">{t('footer', lang)}</p>
    </main>
  )
}
