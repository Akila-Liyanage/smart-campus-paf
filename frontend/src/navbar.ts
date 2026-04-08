import { clearAuth, loadAuth } from './api'
import { applyTheme, getTheme, toggleTheme } from './theme'

const logoUrl = new URL('./assets/Nextlevel.website logo design.png', import.meta.url).href

export function createNavbar() {
  const auth = loadAuth()
  const isAuthed = Boolean(auth && auth.success)
  const displayName = (auth?.username || auth?.email || 'Student').trim()
  const theme = getTheme()
  const toggleIcon = theme === 'dark' ? 'fa-sun' : 'fa-moon'
  const toggleLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

  return `
    <header class="fixed top-0 inset-x-0 z-50">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mt-3 glass shadow-soft rounded-2xl">
          <div class="flex items-center justify-between px-4 py-3 sm:px-6">
            <a href="#home" class="flex items-center gap-3">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl" style="background: color-mix(in srgb, var(--accent) 12%, transparent); border: 1px solid var(--border);">
                <img src="${logoUrl}" alt="CampusHub" class="h-8 w-8 object-contain" />
              </span>
              <div class="leading-tight">
                <div class="text-sm font-black" style="color: var(--text);">CampusHub</div>
                <div class="text-xs" style="color: var(--muted);">Your campus dashboard</div>
              </div>
            </a>

            <nav class="hidden md:flex items-center gap-8 text-sm font-semibold" style="color: var(--muted);">
              <a class="hover:opacity-100 transition-opacity" style="opacity: .9" href="#dashboard">Dashboard</a>
              <a class="hover:opacity-100 transition-opacity" style="opacity: .9" href="#schedule">Schedule</a>
              <a class="hover:opacity-100 transition-opacity" style="opacity: .9" href="#resources">Resources</a>
              <a class="hover:opacity-100 transition-opacity" style="opacity: .9" href="#settings">Settings</a>
              ${isAuthed ? `<a class="hover:opacity-100 transition-opacity" style="opacity: .9" href="#profile">Profile</a>` : ''}
            </nav>

            <div class="flex items-center gap-2 sm:gap-3">
              <button id="theme-toggle" class="btn btn-outline px-3 py-2" type="button" aria-label="${toggleLabel}" title="${toggleLabel}">
                <i class="fa-solid ${toggleIcon}"></i>
              </button>

              ${
                isAuthed
                  ? `
                    <a href="#profile" class="hidden sm:inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold" style="background: color-mix(in srgb, var(--text) 6%, transparent); border: 1px solid var(--border); color: var(--text);">
                      <span class="inline-flex h-6 w-6 items-center justify-center rounded-lg" style="background: var(--accent); color: var(--accent-contrast); font-weight: 900;">${escapeHtml(
                        displayName.charAt(0).toUpperCase()
                      )}</span>
                      <span class="max-w-[12rem] truncate">${escapeHtml(displayName)}</span>
                    </a>
                    <a id="nav-logout" href="#home" class="btn btn-outline px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">Logout</a>
                  `
                  : `
                    <a href="#login" class="btn btn-outline px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">Login</a>
                    <a href="#register" class="btn btn-primary px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">Register</a>
                  `
              }

              <button
                id="nav-toggle"
                class="md:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-200 hover:bg-white/10 transition-colors ring-soft"
                aria-controls="nav-menu"
                aria-expanded="false"
                type="button"
              >
                <span class="sr-only">Open menu</span>
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          <div id="nav-menu" class="md:hidden hidden px-4 py-3 sm:px-6" style="border-top: 1px solid var(--border);">
            <div class="grid gap-2 text-sm font-semibold" style="color: var(--muted);">
              <a class="navlink" href="#dashboard">Dashboard</a>
              <a class="navlink" href="#schedule">Schedule</a>
              <a class="navlink" href="#resources">Resources</a>
              <a class="navlink" href="#settings">Settings</a>
              ${isAuthed ? `<a class="navlink" href="#profile">Profile</a>` : ''}
              ${
                isAuthed
                  ? `
                    <div class="pt-2 grid gap-2">
                      <a href="#profile" class="rounded-xl px-3 py-2 text-sm font-bold" style="background: color-mix(in srgb, var(--text) 6%, transparent); border: 1px solid var(--border); color: var(--text);">
                        Signed in as <span class="font-black" style="color: var(--text);">${escapeHtml(displayName)}</span>
                      </a>
                      <a id="nav-logout-mobile" class="btn btn-outline" href="#home">Logout</a>
                    </div>
                  `
                  : `
                    <div class="grid grid-cols-2 gap-2 pt-2">
                      <a class="btn btn-outline" href="#login">Login</a>
                      <a class="btn btn-primary" href="#register">Register</a>
                    </div>
                  `
              }
            </div>
          </div>
        </div>
      </div>
    </header>
  `
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function initNavbar() {
  // ensure theme is applied (useful on first load)
  applyTheme(getTheme())

  const toggle = document.getElementById('nav-toggle')
  const menu = document.getElementById('nav-menu')
  const themeToggle = document.getElementById('theme-toggle')

  const wireLogout = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    el.addEventListener('click', (e) => {
      e.preventDefault()
      clearAuth()
      window.dispatchEvent(new Event('auth:changed'))
      window.location.hash = '#home'
    })
  }

  wireLogout('nav-logout')
  wireLogout('nav-logout-mobile')

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = toggleTheme()
      const icon = themeToggle.querySelector('i')
      if (icon) {
        icon.classList.remove('fa-sun', 'fa-moon')
        icon.classList.add(next === 'dark' ? 'fa-sun' : 'fa-moon')
      }
      themeToggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
      themeToggle.setAttribute('title', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
    })
  }

  if (!toggle || !menu) return

  const setExpanded = (expanded: boolean) => {
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false')
  }

  toggle.addEventListener('click', () => {
    const isHidden = menu.classList.contains('hidden')
    menu.classList.toggle('hidden')
    setExpanded(isHidden)
  })

  menu.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden')
      setExpanded(false)
    })
  })
}
