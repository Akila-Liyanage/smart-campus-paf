import { clearAuth, loadAuth } from './api'

export function createNavbar() {
  const auth = loadAuth()
  const isAuthed = Boolean(auth && auth.success)
  const displayName = (auth?.username || auth?.email || 'Student').trim()

  return `
    <header class="fixed top-0 inset-x-0 z-50">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mt-3 glass shadow-soft rounded-2xl">
          <div class="flex items-center justify-between px-4 py-3 sm:px-6">
            <a href="#home" class="flex items-center gap-3">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-sky-600 to-cyan-500 text-white font-black">C</span>
              <div class="leading-tight">
                <div class="text-sm font-black text-white">Campus Student Helper</div>
                <div class="text-xs text-slate-300">Smart tools for daily campus life</div>
              </div>
            </a>

            <nav class="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-200">
              <a class="hover:text-white transition-colors" href="#dashboard">Dashboard</a>
              <a class="hover:text-white transition-colors" href="#resources">Resources</a>
              <a class="hover:text-white transition-colors" href="#bookings">My Bookings</a>
              <a class="hover:text-white transition-colors" href="#tickets">Tickets</a>
            </nav>

            <div class="flex items-center gap-2 sm:gap-3">
              ${
                isAuthed
                  ? `
                    <span class="hidden sm:inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs sm:text-sm font-bold text-slate-200">
                      <span class="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white text-xs font-black">${escapeHtml(
                        displayName.charAt(0).toUpperCase()
                      )}</span>
                      <span class="max-w-[12rem] truncate">${escapeHtml(displayName)}</span>
                    </span>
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

          <div id="nav-menu" class="md:hidden hidden border-t border-white/10 px-4 py-3 sm:px-6">
            <div class="grid gap-2 text-sm font-semibold text-slate-200">
              <a class="rounded-xl px-3 py-2 hover:bg-white/10" href="#dashboard">Dashboard</a>
              <a class="rounded-xl px-3 py-2 hover:bg-white/10" href="#resources">Resources</a>
              <a class="rounded-xl px-3 py-2 hover:bg-white/10" href="#bookings">My Bookings</a>
              <a class="rounded-xl px-3 py-2 hover:bg-white/10" href="#tickets">Tickets</a>
              ${
                isAuthed
                  ? `
                    <div class="pt-2 grid gap-2">
                      <div class="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-slate-200 font-bold">
                        Signed in as <span class="font-black text-white">${escapeHtml(displayName)}</span>
                      </div>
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
  const toggle = document.getElementById('nav-toggle')
  const menu = document.getElementById('nav-menu')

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
