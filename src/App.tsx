import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { ChapterScreen } from './components/shell/ChapterScreen'
import { HomeScreen } from './components/shell/HomeScreen'
import { LineRail } from './components/shell/LineRail'
import { findChapter } from './data/network'
import { t } from './i18n/strings'
import { useRoute } from './lib/router'
import { useTheme } from './lib/theme'

export default function App() {
  const route = useRoute()
  const { theme, toggle } = useTheme()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const found = route.chapterId ? findChapter(route.chapterId) : null

  // Close the drawer whenever the route changes (derived during render).
  const routeKey = `${route.lang}/${route.chapterId}/${route.step}`
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey)
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey)
    setDrawerOpen(false)
  }

  useEffect(() => {
    document.documentElement.lang = route.lang
    const brand = t('brand', route.lang)
    document.title = found ? `${found.chapter.title[route.lang]} · ${brand}` : brand
  }, [route.lang, found])

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  const isPlayer = Boolean(found?.chapter.available)

  return (
    <div className="app">
      <Header route={route} theme={theme} onToggleTheme={toggle} onOpenMenu={() => setDrawerOpen(true)} />
      <div className={`shell ${isPlayer ? 'is-player' : 'is-wide'}`}>
        <div className={`rail-wrap${drawerOpen ? ' open' : ''}`}>
          <LineRail
            lang={route.lang}
            currentId={found ? found.chapter.id : null}
            onClose={drawerOpen ? () => setDrawerOpen(false) : undefined}
          />
        </div>
        {drawerOpen && (
          <button className="drawer-backdrop" aria-label={t('closeMenu', route.lang)} onClick={() => setDrawerOpen(false)} />
        )}
        {found ? (
          <ChapterScreen lang={route.lang} line={found.line} chapter={found.chapter} step={route.step} />
        ) : (
          <HomeScreen lang={route.lang} />
        )}
      </div>
    </div>
  )
}
