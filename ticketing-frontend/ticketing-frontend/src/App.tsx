import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import TicketsPage from './pages/Tickets/TicketsPage'
import TicketDetailPage from './pages/Tickets/TicketDetailPage'

function getTheme(): 'dark' | 'light' {
  const stored = localStorage.getItem('theme') as 'dark' | 'light' | null
  return stored ?? 'dark'
}

function applyTheme(theme: 'dark' | 'light') {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}

function Navbar() {
  const location = useLocation()
  const [theme, setTheme] = useState<'dark' | 'light'>(getTheme)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => { applyTheme(theme) }, [theme])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('theme', next)
  }

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/tickets', label: 'Tickets' },
  ]

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mt-3 glass shadow-soft rounded-2xl">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <Link to="/" className="flex items-center gap-3">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl font-black text-sm"
                style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }}
              >
                CH
              </span>
              <div className="leading-tight">
                <div className="text-sm font-black" style={{ color: 'var(--text)' }}>CampusHub</div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>Ticketing Module</div>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-2 text-sm font-semibold">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  to={l.href}
                  className="navlink font-semibold"
                  style={{ color: location.pathname.startsWith(l.href) && l.href !== '/' || location.pathname === l.href ? 'var(--text)' : 'var(--muted)' }}
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                className="btn btn-outline px-3 py-2"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} />
              </button>

              <Link to="/tickets" className="btn btn-primary px-3 py-2 text-xs sm:px-4 sm:text-sm hidden sm:inline-flex">
                <i className="fa-solid fa-ticket" />
                Tickets
              </Link>

              <button
                className="md:hidden inline-flex items-center justify-center rounded-xl p-2 transition-colors"
                style={{ color: 'var(--text)' }}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Open menu"
              >
                <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'} text-lg`} />
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="md:hidden px-4 py-4 sm:px-6 space-y-2" style={{ borderTop: '1px solid var(--border)' }}>
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  to={l.href}
                  className="navlink block"
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function HomePage() {
  return (
    <main className="pt-24 min-h-screen" style={{ background: 'var(--bg)' }}>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-dot-grid" />
        <div className="absolute -top-24 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-indigo-200/10 blur-3xl animate-float" />
        <div className="absolute -bottom-32 -right-24 h-80 w-80 sm:h-[28rem] sm:w-[28rem] rounded-full bg-sky-200/8 blur-3xl animate-float-slow" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-2xl mx-auto text-center space-y-7">
            <div
              className="inline-flex items-center gap-3 rounded-full px-4 py-2 glass shadow-soft"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                Maintenance & Incident Ticketing
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight" style={{ color: 'var(--text)' }}>
              Report issues.{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
                Track fixes.
              </span>
            </h1>

            <p className="text-lg sm:text-xl leading-relaxed" style={{ color: 'var(--muted)' }}>
              Submit and track campus maintenance requests and incidents in one clean dashboard. Fast, simple, and always up to date.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link to="/tickets" className="btn btn-primary px-8 py-3 text-base">
                <i className="fa-solid fa-ticket" />
                View Tickets
              </Link>
              <Link to="/tickets" className="btn btn-outline px-8 py-3 text-base">
                <i className="fa-solid fa-plus" />
                Report Incident
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 max-w-sm mx-auto">
              {[
                { value: '10s', label: 'to report' },
                { value: '24/7', label: 'available' },
                { value: 'Live', label: 'tracking' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl p-4 ring-soft text-center"
                  style={{ background: 'color-mix(in srgb, var(--text) 4%, transparent)', border: '1px solid var(--border)' }}
                >
                  <div className="text-xl font-black" style={{ color: 'var(--text)' }}>{s.value}</div>
                  <div className="text-[11px] font-black uppercase tracking-widest mt-1" style={{ color: 'var(--muted)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default function App() {
  useEffect(() => { applyTheme(getTheme()) }, [])

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tickets" element={<TicketsPage />} />
        <Route path="/tickets/:id" element={<TicketDetailPage />} />
        <Route path="*" element={<Navigate to="/tickets" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
