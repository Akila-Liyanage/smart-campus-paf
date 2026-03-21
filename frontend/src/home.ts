export function createHomePage() {
  return `
    <main class="pt-24">
      <!-- HERO -->
      <section id="home" class="relative overflow-hidden">
        <div class="absolute inset-0 bg-dot-grid"></div>
        <div class="absolute -top-24 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-blue-200/50 blur-3xl animate-float"></div>
        <div class="absolute -bottom-32 -right-24 h-80 w-80 sm:h-[28rem] sm:w-[28rem] rounded-full bg-purple-200/45 blur-3xl animate-float-slow"></div>

        <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div class="grid lg:grid-cols-12 gap-10 items-center">
            <div class="lg:col-span-7 space-y-7">
              <div class="inline-flex items-center gap-3 rounded-full glass px-4 py-2 shadow-soft">
                <span class="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                <span class="text-xs font-black uppercase tracking-widest text-slate-600">Student Helper • Timetables • Notices • Resources</span>
              </div>

              <h1 class="text-balance text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.05]">
                Your campus, organized.
                <span class="block bg-gradient-to-r from-blue-700 via-purple-700 to-emerald-600 bg-clip-text text-transparent">In one smart dashboard.</span>
              </h1>

              <p class="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
                Find schedules, announcements, library updates, and campus services fast. Designed for students who want less searching and more studying.
              </p>

              <!-- Search + Quick Actions -->
              <div class="space-y-4">
                <div class="glass shadow-soft rounded-2xl p-3 sm:p-4">
                  <div class="flex flex-col sm:flex-row gap-3">
                    <label class="sr-only" for="search">Search</label>
                    <div class="flex-1 flex items-center gap-3 rounded-xl bg-white/70 border border-white/50 px-4 py-3">
                      <svg class="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input id="search" placeholder="Search timetable, bus, lecture hall, notices…" class="w-full bg-transparent outline-none text-sm sm:text-base text-slate-800 placeholder:text-slate-500" />
                    </div>
                    <button class="rounded-xl bg-slate-900 px-5 py-3 text-sm sm:text-base font-black text-white hover:bg-slate-800 transition-colors">
                      Search
                    </button>
                  </div>

                  <div class="mt-4 flex flex-wrap gap-2">
                    <a href="#features" class="inline-flex items-center gap-2 rounded-xl bg-white/70 border border-white/50 px-3 py-2 text-sm font-semibold text-slate-700 hover:text-blue-700 hover:bg-white transition-colors">
                      <span class="h-2 w-2 rounded-full bg-blue-600"></span>
                      Timetable
                    </a>
                    <a href="#features" class="inline-flex items-center gap-2 rounded-xl bg-white/70 border border-white/50 px-3 py-2 text-sm font-semibold text-slate-700 hover:text-purple-700 hover:bg-white transition-colors">
                      <span class="h-2 w-2 rounded-full bg-purple-600"></span>
                      Notices
                    </a>
                    <a href="#features" class="inline-flex items-center gap-2 rounded-xl bg-white/70 border border-white/50 px-3 py-2 text-sm font-semibold text-slate-700 hover:text-emerald-700 hover:bg-white transition-colors">
                      <span class="h-2 w-2 rounded-full bg-emerald-600"></span>
                      Library
                    </a>
                    <a href="#features" class="inline-flex items-center gap-2 rounded-xl bg-white/70 border border-white/50 px-3 py-2 text-sm font-semibold text-slate-700 hover:text-blue-700 hover:bg-white transition-colors">
                      <span class="h-2 w-2 rounded-full bg-blue-600"></span>
                      Campus Map
                    </a>
                    <a href="#features" class="inline-flex items-center gap-2 rounded-xl bg-white/70 border border-white/50 px-3 py-2 text-sm font-semibold text-slate-700 hover:text-purple-700 hover:bg-white transition-colors">
                      <span class="h-2 w-2 rounded-full bg-purple-600"></span>
                      GPA Tools
                    </a>
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl">
                  <div class="rounded-2xl bg-white/70 border border-slate-200/70 p-4 ring-soft">
                    <div class="text-2xl font-black text-slate-900">10s</div>
                    <div class="text-xs font-bold text-slate-500 uppercase tracking-widest">to find info</div>
                  </div>
                  <div class="rounded-2xl bg-white/70 border border-slate-200/70 p-4 ring-soft">
                    <div class="text-2xl font-black text-slate-900">24/7</div>
                    <div class="text-xs font-bold text-slate-500 uppercase tracking-widest">available</div>
                  </div>
                  <div class="rounded-2xl bg-white/70 border border-slate-200/70 p-4 ring-soft">
                    <div class="text-2xl font-black text-slate-900">All-in-1</div>
                    <div class="text-xs font-bold text-slate-500 uppercase tracking-widest">dashboard</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: Mock dashboard card (no external images) -->
            <div class="lg:col-span-5">
              <div class="relative">
                <div class="absolute -inset-3 rounded-[2.5rem] bg-gradient-to-br from-blue-600/15 via-purple-600/10 to-emerald-600/10 blur-2xl"></div>
                <div class="relative rounded-[2.5rem] glass shadow-soft overflow-hidden">
                  <div class="px-6 py-5 border-b border-white/50 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                      <div class="h-10 w-10 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600"></div>
                      <div>
                        <div class="text-sm font-black text-slate-900">Today</div>
                        <div class="text-xs text-slate-500">Tuesday • Week 06</div>
                      </div>
                    </div>
                    <span class="text-xs font-black uppercase tracking-widest text-slate-500">Live</span>
                  </div>

                  <div class="p-6 space-y-4">
                    <div class="grid grid-cols-3 gap-3">
                      <div class="rounded-2xl bg-white/70 border border-white/60 p-4 ring-soft">
                        <div class="text-xs font-black text-slate-500 uppercase tracking-widest">Next Class</div>
                        <div class="mt-2 text-sm font-black text-slate-900">CS204</div>
                        <div class="text-xs text-slate-500">09:00 • Hall B2</div>
                      </div>
                      <div class="rounded-2xl bg-white/70 border border-white/60 p-4 ring-soft">
                        <div class="text-xs font-black text-slate-500 uppercase tracking-widest">Library</div>
                        <div class="mt-2 text-sm font-black text-slate-900">2 due</div>
                        <div class="text-xs text-slate-500">in 3 days</div>
                      </div>
                      <div class="rounded-2xl bg-white/70 border border-white/60 p-4 ring-soft">
                        <div class="text-xs font-black text-slate-500 uppercase tracking-widest">Notice</div>
                        <div class="mt-2 text-sm font-black text-slate-900">1 new</div>
                        <div class="text-xs text-slate-500">exam update</div>
                      </div>
                    </div>

                    <div class="rounded-2xl bg-slate-900 text-white p-5 overflow-hidden relative">
                      <div class="absolute inset-0 opacity-40 bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 bg-[length:200%_100%] animate-shimmer"></div>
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

                    <div class="rounded-2xl bg-white/70 border border-white/60 p-5 ring-soft">
                      <div class="text-xs font-black uppercase tracking-widest text-slate-500">Announcements</div>
                      <div class="mt-3 space-y-3">
                        <div class="flex items-start gap-3">
                          <span class="mt-1 h-2.5 w-2.5 rounded-full bg-blue-600"></span>
                          <div>
                            <div class="text-sm font-black text-slate-900">Midterm schedule published</div>
                            <div class="text-xs text-slate-500">Check your department noticeboard</div>
                          </div>
                        </div>
                        <div class="flex items-start gap-3">
                          <span class="mt-1 h-2.5 w-2.5 rounded-full bg-purple-600"></span>
                          <div>
                            <div class="text-sm font-black text-slate-900">Library closes at 6 PM</div>
                            <div class="text-xs text-slate-500">Friday special schedule</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="absolute -left-6 -top-6 hidden sm:block">
                  <div class="glass shadow-soft rounded-2xl p-4 ring-soft">
                    <div class="text-xs font-black uppercase tracking-widest text-slate-500">Bus</div>
                    <div class="mt-2 text-sm font-black text-slate-900">Next shuttle</div>
                    <div class="text-xs text-slate-500">in 7 minutes</div>
                  </div>
                </div>

                <div class="absolute -right-6 -bottom-6 hidden sm:block">
                  <div class="glass shadow-soft rounded-2xl p-4 ring-soft">
                    <div class="text-xs font-black uppercase tracking-widest text-slate-500">Cafeteria</div>
                    <div class="mt-2 text-sm font-black text-slate-900">Menu</div>
                    <div class="text-xs text-slate-500">Rice & curry</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- FEATURES -->
      <section id="features" class="py-20 sm:py-24">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Features</div>
            <h2 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Everything students need, in one place</h2>
            <p class="mt-4 text-lg text-slate-600">Fast access to everyday campus tasks. Clean UI, simple flows, and mobile-friendly layouts.</p>
          </div>

          <div class="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            ${featureCard('Timetable & Rooms', 'Instant class schedule with room changes and reminders.', 'from-blue-600', 'to-blue-500')}
            ${featureCard('Notices & Events', 'Department notices, deadlines, and campus events—always updated.', 'from-purple-600', 'to-purple-500')}
            ${featureCard('Library Helper', 'Track due dates, renewals, and book availability quickly.', 'from-emerald-600', 'to-emerald-500')}
            ${featureCard('Campus Map', 'Find lecture halls, labs, offices, and services with ease.', 'from-blue-700', 'to-purple-600')}
            ${featureCard('GPA Tools', 'Simple GPA calculator and grade planning support.', 'from-purple-700', 'to-emerald-600')}
            ${featureCard('Service Directory', 'Counseling, medical, admin, and more — all in one directory.', 'from-slate-900', 'to-slate-700')}
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section id="how" class="py-20 sm:py-24 bg-slate-50/60 border-y border-slate-200/60">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="grid lg:grid-cols-12 gap-10 items-start">
            <div class="lg:col-span-5">
              <div class="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-widest text-slate-700 ring-soft">How it works</div>
              <h2 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Three steps to a smoother semester</h2>
              <p class="mt-4 text-lg text-slate-600">Designed for speed: open, search, and get exactly what you need.</p>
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
          <div class="relative overflow-hidden rounded-[2.5rem] bg-slate-950 text-white">
            <div class="absolute inset-0 opacity-50 bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 bg-[length:200%_100%] animate-shimmer"></div>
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
                      <button class="rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950 hover:bg-white/90 transition-colors">Create account</button>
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

function featureCard(title: string, description: string, from: string, to: string) {
  return `
    <div class="group rounded-3xl bg-white border border-slate-200/60 p-7 shadow-soft hover:shadow-xl transition-all">
      <div class="flex items-start justify-between">
        <div>
          <div class="h-12 w-12 rounded-2xl bg-gradient-to-br ${from} ${to}"></div>
          <div class="mt-5 text-lg font-black text-slate-900 group-hover:text-blue-700 transition-colors">${title}</div>
          <div class="mt-2 text-sm text-slate-600 leading-relaxed">${description}</div>
        </div>
        <svg class="h-5 w-5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </div>
      <div class="mt-6 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
        <span class="h-2 w-2 rounded-full bg-slate-300 group-hover:bg-blue-600 transition-colors"></span>
        Student-first UX
      </div>
    </div>
  `
}

function stepCard(step: number, title: string, description: string) {
  return `
    <div class="rounded-3xl bg-white border border-slate-200/60 p-6 sm:p-7 shadow-soft">
      <div class="flex items-start gap-4">
        <div class="h-11 w-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black">${step}</div>
        <div>
          <div class="text-lg font-black text-slate-900">${title}</div>
          <div class="mt-2 text-sm text-slate-600 leading-relaxed">${description}</div>
        </div>
      </div>
    </div>
  `
}
