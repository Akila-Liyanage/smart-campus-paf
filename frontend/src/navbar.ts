export function createNavbar() {
  return `
    <header class="fixed top-0 inset-x-0 z-50">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mt-3 glass shadow-soft rounded-2xl">
          <div class="flex items-center justify-between px-4 py-3 sm:px-6">
            <a href="#home" class="flex items-center gap-3">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white font-black">C</span>
              <div class="leading-tight">
                <div class="text-sm font-black text-slate-900">Campus Student Helper</div>
                <div class="text-xs text-slate-500">Smart tools for daily campus life</div>
              </div>
            </a>

            <nav class="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
              <a class="hover:text-blue-700 transition-colors" href="#features">Features</a>
              <a class="hover:text-blue-700 transition-colors" href="#how">How it works</a>
              <a class="hover:text-blue-700 transition-colors" href="#cta">Get started</a>
              <a class="hover:text-blue-700 transition-colors" href="#contact">Contact</a>
            </nav>

            <div class="flex items-center gap-3">
              <a href="#login" class="hidden sm:inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-bold text-slate-800 hover:bg-white/60 transition-colors ring-soft">
                Login
              </a>
              <a href="#register" class="hidden sm:inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 transition-colors">
                Register
              </a>

              <button
                id="nav-toggle"
                class="md:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-700 hover:bg-white/60 transition-colors ring-soft"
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

          <div id="nav-menu" class="md:hidden hidden border-t border-white/50 px-4 py-3 sm:px-6">
            <div class="grid gap-2 text-sm font-semibold text-slate-700">
              <a class="rounded-xl px-3 py-2 hover:bg-white/60" href="#features">Features</a>
              <a class="rounded-xl px-3 py-2 hover:bg-white/60" href="#how">How it works</a>
              <a class="rounded-xl px-3 py-2 hover:bg-white/60" href="#cta">Get started</a>
              <a class="rounded-xl px-3 py-2 hover:bg-white/60" href="#contact">Contact</a>
              <div class="grid grid-cols-2 gap-2 pt-2">
                <a class="rounded-xl px-3 py-2 bg-white/70 border border-white/50 text-slate-800 font-bold text-center" href="#login">Login</a>
                <a class="rounded-xl px-3 py-2 bg-slate-900 text-white font-bold text-center" href="#register">Register</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `
}

export function initNavbar() {
  const toggle = document.getElementById('nav-toggle')
  const menu = document.getElementById('nav-menu')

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
