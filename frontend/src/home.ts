import { createDashboardSection } from './dashboardSection'
import { getJson } from './api'
import heroImage from './assets/Gemini_Generated_Image_y96d90y96d90y96d.png'

type ResourceType = 'LECTURE_HALL' | 'LAB' | 'MEETING_ROOM' | 'EQUIPMENT'
type ResourceStatus = 'ACTIVE' | 'OUT_OF_SERVICE'

type ResourceResponse = {
  id: number
  name: string
  type: ResourceType
  capacity: number | null
  location: string
  status: ResourceStatus
}

export function createHomePage() {
  return `
    <main>
      <!-- HERO -->
      <section id="home" class="relative overflow-hidden min-h-screen">
        <div class="absolute inset-0 bg-dot-grid"></div>
        <div class="pointer-events-none absolute inset-0">
          <img
            src="${heroImage}"
            alt=""
            class="h-full w-full object-cover"
            style="opacity: var(--hero-img-opacity); filter: saturate(var(--hero-img-saturate)) contrast(var(--hero-img-contrast)) brightness(var(--hero-img-brightness));"
          />
          <div
            class="absolute inset-0"
            style="background: radial-gradient(1200px 600px at 20% 20%, var(--hero-spot-1), transparent 70%), radial-gradient(900px 520px at 85% 30%, var(--hero-spot-2), transparent 70%), linear-gradient(180deg, var(--hero-overlay-top), var(--hero-overlay-mid), var(--hero-overlay-bottom));"
          ></div>
        </div>
        <div class="absolute -top-24 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-indigo-200/55 blur-3xl animate-float"></div>
        <div class="absolute -bottom-32 -right-24 h-80 w-80 sm:h-[28rem] sm:w-[28rem] rounded-full bg-sky-200/45 blur-3xl animate-float-slow"></div>

        <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
          <div class="grid lg:grid-cols-12 gap-10 items-center">
            <div class="lg:col-span-7 space-y-7 relative">
              <div class="inline-flex items-center gap-3 rounded-full glass px-4 py-2 shadow-soft">
                <span class="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                <span class="text-xs font-black uppercase tracking-widest text-slate-200">Student Helper • Timetables • Notices • Resources</span>
              </div>

              <h1 class="text-balance text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.05]">
                Your campus, organized.
                <span class="block bg-gradient-to-r from-indigo-700 via-sky-700 to-emerald-600 bg-clip-text text-transparent">In one smart dashboard.</span>
              </h1>

              <p class="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-2xl">
                Find schedules, announcements, library updates, and campus services fast. Designed for students who want less searching and more studying.
              </p>

              <!-- Search + Quick Actions -->
              <div class="space-y-4">
                <div class="glass shadow-soft rounded-2xl p-3 sm:p-4">
                  <div class="flex flex-col sm:flex-row gap-3">
                    <label class="sr-only" for="search">Search</label>
                    <div class="flex-1 flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3">
                      <svg class="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input id="search" placeholder="Search timetable, bus, lecture hall, notices…" class="w-full bg-transparent outline-none text-sm sm:text-base text-slate-100 placeholder:text-slate-400" />
                    </div>
                    <button id="home-search-btn" class="btn btn-primary px-6 py-3" type="button">
                      Search
                    </button>
                  </div>

                  <div class="mt-4 flex flex-wrap gap-2">
                    <a href="#schedule" class="chip">
                      <span class="h-2 w-2 rounded-full bg-indigo-600"></span>
                      Timetable
                    </a>
                    <a href="#tickets" class="chip">
                      <span class="h-2 w-2 rounded-full bg-sky-600"></span>
                      Notices
                    </a>
                    <a href="#resources" class="chip">
                      <span class="h-2 w-2 rounded-full bg-emerald-600"></span>
                      Library
                    </a>
                    <a href="#features" class="chip">
                      <span class="h-2 w-2 rounded-full bg-cyan-600"></span>
                      Campus Map
                    </a>
                    <a href="#features" class="chip">
                      <span class="h-2 w-2 rounded-full bg-indigo-600"></span>
                      GPA Tools
                    </a>
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl">
                  <div class="rounded-2xl bg-white/5 border border-white/10 p-4 ring-soft">
                    <div class="text-2xl font-black text-white">10s</div>
                    <div class="text-xs font-bold text-slate-400 uppercase tracking-widest">to find info</div>
                  </div>
                  <div class="rounded-2xl bg-white/5 border border-white/10 p-4 ring-soft">
                    <div class="text-2xl font-black text-white">24/7</div>
                    <div class="text-xs font-bold text-slate-400 uppercase tracking-widest">available</div>
                  </div>
                  <div class="rounded-2xl bg-white/5 border border-white/10 p-4 ring-soft">
                    <div class="text-2xl font-black text-white">All-in-1</div>
                    <div class="text-xs font-bold text-slate-400 uppercase tracking-widest">dashboard</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: Mock dashboard card (no external images) -->
            <div class="lg:col-span-5">
              <div class="relative">
                <div class="absolute -inset-3 rounded-[2.5rem] bg-gradient-to-br from-indigo-600/14 via-sky-600/10 to-emerald-600/10 blur-2xl"></div>
                <div class="relative rounded-[2.5rem] glass shadow-soft overflow-hidden">
                  <div class="px-6 py-5 border-b border-white/10 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                      <div class="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-600 via-sky-600 to-cyan-500"></div>
                      <div>
                        <div class="text-sm font-black text-white">Today</div>
                        <div class="text-xs text-slate-300">Tuesday • Week 06</div>
                      </div>
                    </div>
                    <span class="text-xs font-black uppercase tracking-widest text-slate-300">Live</span>
                  </div>

                  <div class="p-6 space-y-4">
                    <div class="grid grid-cols-3 gap-3">
                      <div class="rounded-2xl bg-white/5 border border-white/10 p-4 ring-soft">
                        <div class="text-xs font-black text-slate-400 uppercase tracking-widest">Next Class</div>
                        <div class="mt-2 text-sm font-black text-white">CS204</div>
                        <div class="text-xs text-slate-400">09:00 • Hall B2</div>
                      </div>
                      <div class="rounded-2xl bg-white/5 border border-white/10 p-4 ring-soft">
                        <div class="text-xs font-black text-slate-400 uppercase tracking-widest">Library</div>
                        <div class="mt-2 text-sm font-black text-white">2 due</div>
                        <div class="text-xs text-slate-400">in 3 days</div>
                      </div>
                      <div class="rounded-2xl bg-white/5 border border-white/10 p-4 ring-soft">
                        <div class="text-xs font-black text-slate-400 uppercase tracking-widest">Notice</div>
                        <div class="mt-2 text-sm font-black text-white">1 new</div>
                        <div class="text-xs text-slate-400">exam update</div>
                      </div>
                    </div>

                    <div class="rounded-2xl bg-slate-900 text-white p-5 overflow-hidden relative">
                      <div class="absolute inset-0 opacity-40 bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 bg-[length:200%_100%] animate-shimmer"></div>
                      <div class="relative">
                        <div class="flex items-center justify-between">
                          <div>
                            <div class="text-xs font-black uppercase tracking-widest text-white/70">Focus Plan</div>
                            <div class="mt-1 text-lg font-black">2 tasks before 12:00</div>
                          </div>
                          <div class="h-10 w-10 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3" />
                            </svg>
                          </div>
                        </div>
                        <div class="mt-4 space-y-2">
                          <div class="flex items-center justify-between text-sm">
                            <span class="font-semibold">Submit assignment</span>
                            <span class="text-white/70">11:30</span>
                          </div>
                          <div class="flex items-center justify-between text-sm">
                            <span class="font-semibold">Print lab report</span>
                            <span class="text-white/70">12:00</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="rounded-2xl bg-white/5 border border-white/10 p-5 ring-soft">
                      <div class="text-xs font-black uppercase tracking-widest text-slate-400">Announcements</div>
                      <div class="mt-3 space-y-3">
                        <div class="flex items-start gap-3">
                          <span class="mt-1 h-2.5 w-2.5 rounded-full bg-blue-600"></span>
                          <div>
                            <div class="text-sm font-black text-white">Midterm schedule published</div>
                            <div class="text-xs text-slate-400">Check your department noticeboard</div>
                          </div>
                        </div>
                        <div class="flex items-start gap-3">
                          <span class="mt-1 h-2.5 w-2.5 rounded-full bg-purple-600"></span>
                          <div>
                            <div class="text-sm font-black text-white">Library closes at 6 PM</div>
                            <div class="text-xs text-slate-400">Friday special schedule</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="absolute -left-6 -top-6 hidden sm:block">
                  <div class="glass shadow-soft rounded-2xl p-4 ring-soft">
                    <div class="text-xs font-black uppercase tracking-widest text-slate-400">Bus</div>
                    <div class="mt-2 text-sm font-black text-white">Next shuttle</div>
                    <div class="text-xs text-slate-400">in 7 minutes</div>
                  </div>
                </div>

                <div class="absolute -right-6 -bottom-6 hidden sm:block">
                  <div class="glass shadow-soft rounded-2xl p-4 ring-soft">
                    <div class="text-xs font-black uppercase tracking-widest text-slate-400">Cafeteria</div>
                    <div class="mt-2 text-sm font-black text-white">Menu</div>
                    <div class="text-xs text-slate-400">Rice & curry</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- DASHBOARD (merged into Home) -->
      ${createDashboardSection()}

      <!-- RESOURCES PREVIEW -->
      <section id="home-resources" class="py-12 sm:py-16 bg-white/5 border-y border-white/10">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div class="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs font-black uppercase tracking-widest text-slate-200">Campus Resources</div>
              <h2 class="mt-4 text-2xl sm:text-3xl font-black tracking-tight text-white">Resources at a glance</h2>
              <p class="mt-2 text-sm sm:text-base text-slate-300">A quick preview of facilities and assets. Open the catalogue for details.</p>
            </div>
            <a class="btn btn-outline" href="#resources">View all</a>
          </div>

          <div id="home-resource-preview" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
          <div id="home-resource-preview-empty" class="hidden mt-6 text-sm text-slate-300">No resources to show.</div>
          <div id="home-resource-preview-error" class="hidden mt-6 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400"></div>
        </div>
      </section>

      <!-- FEATURES -->
      <section id="features" class="py-20 sm:py-24">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Features</div>
            <h2 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Everything students need, in one place</h2>
            <p class="mt-4 text-lg text-slate-300">Fast access to everyday campus tasks. Clean UI, simple flows, and mobile-friendly layouts.</p>
          </div>

          <div class="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            ${featureCard('Timetable & Rooms', 'Instant class schedule with room changes and reminders.', 'from-indigo-600', 'to-sky-500')}
            ${featureCard('Notices & Events', 'Department notices, deadlines, and campus events—always updated.', 'from-sky-600', 'to-cyan-500')}
            ${featureCard('Library Helper', 'Track due dates, renewals, and book availability quickly.', 'from-emerald-600', 'to-lime-500')}
            ${featureCard('Campus Map', 'Find lecture halls, labs, offices, and services with ease.', 'from-indigo-700', 'to-cyan-500')}
            ${featureCard('GPA Tools', 'Simple GPA calculator and grade planning support.', 'from-violet-600', 'to-indigo-600')}
            ${featureCard('Service Directory', 'Counseling, medical, admin, and more — all in one directory.', 'from-slate-900', 'to-slate-700')}
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section id="how" class="py-20 sm:py-24 bg-white/5 border-y border-white/10">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="grid lg:grid-cols-12 gap-10 items-start">
            <div class="lg:col-span-5">
              <div class="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs font-black uppercase tracking-widest text-slate-200 ring-soft">How it works</div>
              <h2 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Three steps to a smoother semester</h2>
              <p class="mt-4 text-lg text-slate-300">Designed for speed: open, search, and get exactly what you need.</p>
            </div>

            <div class="lg:col-span-7 grid gap-4">
              ${stepCard(1, 'Sign in with your campus email', 'Keep your schedule and resources synced to your account.')}
              ${stepCard(2, 'Pin what you use daily', 'Timetable, library, notices, and services—one tap away.')}
              ${stepCard(3, 'Get updates without hunting', 'See changes instantly: room updates, deadlines, new notices.')}
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section id="cta" class="py-20 sm:py-28">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="relative overflow-hidden rounded-[2.5rem] bg-slate-900 text-white">
            <div class="absolute inset-0 opacity-55 bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 bg-[length:200%_100%] animate-shimmer"></div>
            <div class="relative p-10 sm:p-14 lg:p-16">
              <div class="grid lg:grid-cols-12 gap-10 items-center">
                <div class="lg:col-span-7">
                  <h2 class="text-3xl sm:text-4xl font-black tracking-tight">Launch your student dashboard today</h2>
                  <p class="mt-4 text-lg text-white/80">Start with your timetable and notices. Add more modules when you’re ready.</p>
                </div>
                <div class="lg:col-span-5">
                  <div class="glass-dark rounded-2xl p-4 sm:p-5">
                    <div class="grid gap-3">
                      <input class="w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 text-sm outline-none placeholder:text-white/50" placeholder="Campus email" />
                      <a href="#register" class="btn btn-outline bg-white text-slate-900 hover:bg-white/90">Create account</a>
                      <div class="text-xs text-white/70">By continuing, you agree to the Terms and Privacy Policy.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
}

export function initHomePage() {
  const searchInput = document.getElementById('search') as HTMLInputElement | null
  const searchBtn = document.getElementById('home-search-btn') as HTMLButtonElement | null

  const runHomeSearch = () => {
    const raw = (searchInput?.value || '').trim().toLowerCase()
    if (!raw) return

    const hasAny = (...words: string[]) => words.some((w) => raw.includes(w))

    if (hasAny('timetable', 'schedule', 'class', 'lecture', 'room')) {
      window.location.hash = '#schedule'
      return
    }

    if (hasAny('resource', 'resources', 'hall', 'lab', 'meeting', 'equipment', 'facility', 'facilities')) {
      window.location.hash = '#resources'
      return
    }

    if (hasAny('notice', 'notices', 'ticket', 'tickets', 'support', 'help')) {
      window.location.hash = '#tickets'
      return
    }

    if (hasAny('booking', 'bookings', 'reserve', 'reservation')) {
      window.location.hash = '#bookings'
      return
    }

    window.location.hash = '#dashboard'
  }

  searchBtn?.addEventListener('click', runHomeSearch)
  searchInput?.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent
    if (ev.key !== 'Enter') return
    ev.preventDefault()
    runHomeSearch()
  })

  const listEl = document.getElementById('home-resource-preview')
  const emptyEl = document.getElementById('home-resource-preview-empty')
  const errorEl = document.getElementById('home-resource-preview-error')
  if (!listEl || !emptyEl || !errorEl) return

  const clearError = () => {
    errorEl.classList.add('hidden')
    errorEl.textContent = ''
  }

  const showError = (msg: string) => {
    errorEl.textContent = msg
    errorEl.classList.remove('hidden')
  }

  const showLoading = () => {
    clearError()
    emptyEl.classList.add('hidden')
    listEl.innerHTML = new Array(3)
      .fill(0)
      .map(
        () => `
          <div class="rounded-2xl bg-white/5 border border-white/10 p-5 ring-soft animate-pulse">
            <div class="h-3 w-24 rounded bg-white/10"></div>
            <div class="mt-3 h-5 w-3/4 rounded bg-white/10"></div>
            <div class="mt-3 grid grid-cols-2 gap-3">
              <div class="h-4 rounded bg-white/10"></div>
              <div class="h-4 rounded bg-white/10"></div>
            </div>
          </div>
        `
      )
      .join('')
  }

  const renderCard = (r: ResourceResponse) => {
    const cap = r.capacity === null || r.capacity === undefined ? '—' : `${r.capacity} pax`
    const type = r.type.replaceAll('_', ' ')
    const statusCls =
      r.status === 'ACTIVE'
        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        : 'bg-red-500/10 text-red-400 border-red-500/20'
    const statusText = r.status === 'ACTIVE' ? 'Active' : 'Offline'

    return `
      <a href="#resources" class="rounded-2xl bg-white/5 border border-white/10 p-5 ring-soft shadow-soft hover:bg-white/7 transition-all block">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-xs font-black uppercase tracking-widest text-slate-400">${escapeHtml(type)}</div>
            <div class="mt-2 text-lg font-black truncate text-white" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</div>
          </div>
          <span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusCls}">${statusText}</span>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <div class="text-[10px] font-black uppercase tracking-widest text-slate-400">Location</div>
            <div class="mt-1 font-semibold truncate text-slate-200" title="${escapeHtml(r.location)}">${escapeHtml(r.location)}</div>
          </div>
          <div>
            <div class="text-[10px] font-black uppercase tracking-widest text-slate-400">Capacity</div>
            <div class="mt-1 font-semibold text-slate-200">${escapeHtml(cap)}</div>
          </div>
        </div>
      </a>
    `
  }

  const load = async () => {
    showLoading()

    try {
      const items = await getJson<ResourceResponse[]>('/resources?status=ACTIVE')
      const top = (items || []).slice(0, 3)
      listEl.innerHTML = top.map(renderCard).join('')
      emptyEl.classList.toggle('hidden', top.length !== 0)
    } catch (e) {
      listEl.innerHTML = ''
      emptyEl.classList.add('hidden')
      showError(e instanceof Error ? e.message : 'Failed to load resources')
    }
  }

  void load()
}

function featureCard(title: string, description: string, from: string, to: string) {
  return `
    <div class="group rounded-3xl bg-white/5 border border-white/10 p-7 shadow-soft hover:bg-white/7 transition-all">
      <div class="flex items-start justify-between">
        <div>
          <div class="h-12 w-12 rounded-2xl bg-gradient-to-br ${from} ${to} flex items-center justify-center" style="color: var(--accent-contrast)">
            ${featureIcon(title)}
          </div>
          <div class="mt-5 text-lg font-black text-white group-hover:text-indigo-200 transition-colors">${title}</div>
          <div class="mt-2 text-sm text-slate-300 leading-relaxed">${description}</div>
        </div>
        <svg class="h-5 w-5 text-slate-500 group-hover:text-indigo-300 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </div>
      <div class="mt-6 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
        <span class="h-2 w-2 rounded-full bg-slate-500 group-hover:bg-indigo-400 transition-colors"></span>
        Student-first UX
      </div>
    </div>
  `
}

function featureIcon(title: string) {
  const base = 'h-6 w-6'

  const calendar = `
    <svg class="${base}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 3v3M16 3v3" />
      <path d="M4 9h16" />
      <path d="M5 6h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
      <path d="M8 13h2M14 13h2M8 17h2M14 17h2" />
    </svg>
  `

  const bell = `
    <svg class="${base}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  `

  const book = `
    <svg class="${base}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M8 6h9M8 10h9" />
    </svg>
  `

  const map = `
    <svg class="${base}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z" />
      <path d="M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
    </svg>
  `

  const calculator = `
    <svg class="${base}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
      <path d="M8 6h8" />
      <path d="M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2" />
    </svg>
  `

  const directory = `
    <svg class="${base}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M4 17h16" />
      <path d="M7 7v10" />
      <path d="M4 4h16v16H4z" />
      <path d="M11 10h6M11 14h6" />
    </svg>
  `

  if (title.includes('Timetable')) return calendar
  if (title.includes('Notices')) return bell
  if (title.includes('Library')) return book
  if (title.includes('Map')) return map
  if (title.includes('GPA')) return calculator
  return directory
}

function stepCard(step: number, title: string, description: string) {
  return `
    <div class="rounded-3xl bg-white/5 border border-white/10 p-6 sm:p-7 shadow-soft">
      <div class="flex items-start gap-4">
        <div class="h-11 w-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black">${step}</div>
        <div>
          <div class="text-lg font-black text-white">${title}</div>
          <div class="mt-2 text-sm text-slate-300 leading-relaxed">${description}</div>
        </div>
      </div>
    </div>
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
