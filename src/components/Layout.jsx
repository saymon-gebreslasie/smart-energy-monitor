import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Icon from './Icon.jsx'
import { useData } from '../state/Store.jsx'
import { useI18n } from '../i18n/index.jsx'

const NAV = [
  { to: '/', key: 'nav.home', icon: 'home', end: true, desktopOnly: true },
  { to: '/dashboard', key: 'nav.dashboard', icon: 'dashboard' },
  { to: '/appliances', key: 'nav.appliances', short: 'nav.appliancesShort', icon: 'plug' },
  { to: '/estimator', key: 'nav.estimator', icon: 'calc' },
  { to: '/insights', key: 'nav.insights', icon: 'chart' },
  { to: '/help', key: 'nav.help', icon: 'help' },
]

export function Logo() {
  const { t } = useI18n()
  return (
    <Link to="/" className="flex items-center gap-2.5 text-ink" aria-label={t('a11y.home')}>
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#134E4A" />
        <path d="M8 20a8 8 0 1 1 16 0" fill="none" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16 20l4-6" stroke="#F1F5F9" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="font-display text-[1.12rem] font-bold tracking-tight leading-none">Smart Energy<br className="sm:hidden" /> Monitor</span>
    </Link>
  )
}

export function LangSwitch() {
  const { lang, setLang, t } = useI18n()
  return (
    <div role="group" aria-label={t('a11y.language')} className="flex rounded-full bg-white border border-line p-0.5 text-[.82rem] font-bold">
      {[['en', 'EN'], ['am', 'አማ']].map(([code, label]) => (
        <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => setLang(code)}
          className={`rounded-full px-2.5 py-1 transition-colors ${lang === code ? 'bg-ink text-white' : 'text-slate hover:text-ink'}`}>{label}</button>
      ))}
    </div>
  )
}

function DemoBanner() {
  const { isDemo, startMine } = useData()
  const { t } = useI18n()
  const { pathname } = useLocation()
  if (!isDemo || pathname === '/') return null
  return (
    <div className="bg-amber-soft border-b border-amber/40">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
        <p className="text-[.92rem] text-amber-deep font-medium">{t('demo.banner')}</p>
        <Link to="/appliances" onClick={startMine} className="text-[.92rem] font-bold text-ink underline decoration-amber decoration-2 underline-offset-4 hover:decoration-ink">
          {t('demo.start')}
        </Link>
      </div>
    </div>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  const { t } = useI18n()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:rounded-lg">{t('a11y.skip')}</a>
      <header className="sticky top-0 z-30 bg-mist/90 backdrop-blur border-b border-line">
        <div className="wrap flex items-center justify-between gap-3 h-16">
          <Logo />
          <nav aria-label={t('a11y.main')} className="hidden md:flex items-center gap-1">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) => `relative px-3.5 py-2 rounded-full text-[.95rem] font-semibold transition-colors ${isActive ? 'bg-ink text-white' : 'text-slate-ink hover:bg-white'}`}>
                {t(n.key)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2" id="header-actions">
            <LangSwitch />
          </div>
        </div>
      </header>

      <DemoBanner />

      <main id="main" className="flex-1"><Outlet /></main>

      <footer className="border-t border-line bg-white pb-28 md:pb-0">
        <div className="wrap py-8 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <p className="hint max-w-xl">{t('footer.disclaimer')}</p>
          <p className="hint">Smart Energy Monitor</p>
        </div>
      </footer>

      <nav aria-label={t('a11y.main')} className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-line pb-[env(safe-area-inset-bottom)]">
        <ul className="grid grid-cols-5">
          {NAV.filter((n) => !n.desktopOnly).map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} className={({ isActive }) => `flex flex-col items-center gap-1 pt-2.5 pb-2 text-[.72rem] font-semibold ${isActive ? 'text-teal' : 'text-slate'}`}>
                {({ isActive }) => (
                  <>
                    <span className={`grid place-items-center h-7 w-12 rounded-full transition-colors ${isActive ? 'bg-teal-soft' : ''}`}><Icon name={n.icon} size={20} /></span>
                    {t(n.short || n.key)}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
