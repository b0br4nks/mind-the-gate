import { useEffect } from 'react'
import { WhatIsAPipeline } from './chapters/WhatIsAPipeline'
import { Header } from './components/Header'
import { MetroMap } from './components/MetroMap'
import { findChapter, network } from './data/network'
import { t, type Lang } from './i18n/strings'
import { navigate, useRoute } from './lib/router'
import { useTheme } from './lib/theme'

function Home({ lang }: { lang: Lang }) {
  return (
    <>
      <section className="hero">
        <div className="eyebrow">{t('tagline', lang)}</div>
        <h1>{t('heroTitle', lang)}</h1>
        <p>{t('heroText', lang)}</p>
        <button className="btn primary" onClick={() => navigate({ lang, chapterId: '1-2' })}>
          {t('start', lang)}
        </button>
      </section>
      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 22, margin: '0 0 4px' }}>{t('mapTitle', lang)}</h2>
        <p className="hint" style={{ marginTop: 0, marginBottom: 16 }}>
          {t('mapHint', lang)}
        </p>
        <div className="card map-card">
          <MetroMap lang={lang} />
        </div>
        <div className="legend">
          {network.map((line) => (
            <span key={line.number}>
              <i style={{ background: line.color }} />
              {t('line', lang)} {line.number} · {line.name[lang]}
            </span>
          ))}
        </div>
      </section>
    </>
  )
}

function ChapterPage({ lang, chapterId, step }: { lang: Lang; chapterId: string; step: number }) {
  const found = findChapter(chapterId)
  if (!found) return <Home lang={lang} />
  const { line, chapter } = found

  return (
    <>
      <div className="chapter-head">
        <a className="back-link" href={`#/${lang}`}>
          {t('backToMap', lang)}
        </a>
        <h1>
          <span className="line-badge" style={{ background: line.color }}>
            {chapter.id.replace('-', '.')}
          </span>
          {chapter.title[lang]}
        </h1>
      </div>
      {chapter.id === '1-2' ? (
        <WhatIsAPipeline lang={lang} step={step} />
      ) : (
        <div className="card soon-box">
          <h2>{t('soonTitle', lang)}</h2>
          <p className="hint">{t('soonText', lang)}</p>
        </div>
      )}
    </>
  )
}

export default function App() {
  const route = useRoute()
  const { theme, toggle } = useTheme()

  useEffect(() => {
    document.documentElement.lang = route.lang
    const found = route.chapterId ? findChapter(route.chapterId) : null
    const brand = route.lang === 'fr' ? 'Prochain arrêt : Prod' : 'Next Stop: Prod'
    document.title = found ? `${found.chapter.title[route.lang]} · ${brand}` : brand
  }, [route])

  return (
    <div className="app">
      <Header route={route} theme={theme} onToggleTheme={toggle} />
      <main className="main">
        {route.chapterId ? (
          <ChapterPage lang={route.lang} chapterId={route.chapterId} step={route.step} />
        ) : (
          <Home lang={route.lang} />
        )}
      </main>
      <footer className="footer">{t('footer', route.lang)}</footer>
    </div>
  )
}
