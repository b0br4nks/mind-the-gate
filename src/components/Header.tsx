import { t, type Lang } from '../i18n/strings'
import { navigate, type Route } from '../lib/router'
import type { Theme } from '../lib/theme'
import { Icon } from './ui/Icon'

interface Props {
  route: Route
  theme: Theme
  onToggleTheme: () => void
  onOpenMenu: () => void
}

export function Header({ route, theme, onToggleTheme, onOpenMenu }: Props) {
  const setLang = (lang: Lang) => {
    // Keep the current chapter and step when switching language.
    navigate({ ...route, lang })
  }

  return (
    <header className="header">
      <button className="icon-button menu-button" onClick={onOpenMenu} aria-label={t('openMenu', route.lang)}>
        <Icon name="menu" />
      </button>
      <a className="brand" href={`#/${route.lang}`}>
        <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="var(--text)" />
          <path
            d="M6 22 L13 10 L19 18 L26 8"
            fill="none"
            stroke="var(--line-1)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="13" cy="10" r="3.2" fill="var(--bg)" stroke="var(--line-1)" strokeWidth="2" />
          <circle cx="19" cy="18" r="3.2" fill="var(--bg)" stroke="var(--line-1)" strokeWidth="2" />
        </svg>
        <span>{t('brand', route.lang)}</span>
      </a>
      <div className="header-spacer" />
      <div className="toggle-group" role="group" aria-label={t('language', route.lang)}>
        <button aria-pressed={route.lang === 'fr'} onClick={() => setLang('fr')} lang="fr">
          FR
        </button>
        <button aria-pressed={route.lang === 'en'} onClick={() => setLang('en')} lang="en">
          EN
        </button>
      </div>
      <button
        className="icon-button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? t('themeToLight', route.lang) : t('themeToDark', route.lang)}
        title={theme === 'dark' ? t('themeToLight', route.lang) : t('themeToDark', route.lang)}
      >
        {theme === 'dark' ? (
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" fill="currentColor" />
            <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </g>
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" fill="currentColor" />
          </svg>
        )}
      </button>
    </header>
  )
}
