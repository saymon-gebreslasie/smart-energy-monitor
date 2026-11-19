import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Icon from './Icon.jsx'
import { useData } from '../state/Store.jsx'

const NAV = [
  { to: '/', label: 'Home', icon: 'home', end: true, desktopOnly: true },
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/appliances', label: 'My appliances', short: 'Appliances', icon: 'plug' },
  { to: '/estimator', label: 'Estimator', icon: 'calc' },
  { to: '/insights', label: 'Insights', icon: 'chart' },
  { to: '/help', label: 'Help', icon: 'help' },
]

export function Logo({ light = false }) {
  return (
    <Link to="/" className={`flex items-center gap-2.5 ${light ? 'text-white' : 'text-ink'}`} aria-label="Smart Energy Monitor, home">
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={light ? '#0F766E' : '#134E4A'} />
        <path d="M8 20a8 8 0 1 1 16 0" fill="none" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16 20l4-6" stroke="#F1F5F9" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="font-display text-[1.12rem] font-bold tracking-tight leading-none">
        Smart Energy<br className="sm:hidden" /> <span className="sm:ml-0">Monitor</span>
      </span>
    </Link>
  )
}

function DemoBanner() {
  const { isDemo, startMine } = useData()
  const { pathname } = useLocation()
  if (!isDemo || pathname === '/') return null
  return (
    <div className="bg-amber-soft border-b border-amber/40">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
        <p className="text-[.92rem] text-amber-deep font-medium">
          Demo mode: this is fictional sample data for a made-up family.
        </p>
        <Link to="/appliances" onClick={startMine} className="text-[.92rem] font-bold text-ink underline decoration-amber decoration-2 underline-offset-4 hover:decoration-ink">
          Start my own household
        </Link>
      </div>
    </div>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:rounded-lg">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 bg-mist/90 backdrop-blur border-b border-line">
        <div className="wrap flex items-center justify-between h-16">
          <Logo />
          <nav aria-label="Main" className="hidden md:flex items-center gap-1">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 rounded-full text-[.95rem] font-semibold transition-colors ${isActive ? 'bg-ink text-white' : 'text-slate-ink hover:bg-white'}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/help" className="md:hidden text-ink p-2 -mr-2" aria-label="Help and learning"><Icon name="help" /></Link>
        </div>
      </header>

      <DemoBanner />

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-white pb-28 md:pb-0">
        <div className="wrap py-8 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <p className="hint max-w-xl">
            Estimates only. This website calculates from the power ratings and hours you enter. It does not read your electricity meter. Your data stays on your device.
          </p>
          <p className="hint">Smart Energy Monitor</p>
        </div>
      </footer>

      <nav aria-label="Main" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-line pb-[env(safe-area-inset-bottom)]">
        <ul className="grid grid-cols-5">
          {NAV.filter((n) => !n.desktopOnly).map((n) => (
            <li key={n.to}>
              <NavLink to={n.to}
                className={({ isActive }) => `flex flex-col items-center gap-1 pt-2.5 pb-2 text-[.72rem] font-semibold ${isActive ? 'text-teal' : 'text-slate'}`}>
                {({ isActive }) => (
                  <>
                    <span className={`grid place-items-center h-7 w-12 rounded-full transition-colors ${isActive ? 'bg-teal-soft' : ''}`}>
                      <Icon name={n.icon} size={20} />
                    </span>
                    {n.short || n.label}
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
