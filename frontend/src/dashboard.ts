export function createDashboardPage() {
  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div class="grid gap-6">
          <div class="card shadow-soft p-6 sm:p-8">
            <div class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black uppercase tracking-widest" style="background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--text); border: 1px solid color-mix(in srgb, var(--accent) 30%, var(--border));">
              <i class="fa-solid fa-grid-2"></i>
              Dashboard
            </div>
            <div class="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 class="text-3xl sm:text-4xl font-black tracking-tight" style="color: var(--text);">Campus dashboard</h1>
                <p class="mt-2 text-sm sm:text-base" style="color: var(--muted);">Search tools, jump to actions, and see your status at a glance.</p>
              </div>
            </div>

            <div class="mt-6">
              <label class="text-xs font-black uppercase tracking-widest" style="color: var(--muted);">Search</label>
              <div class="mt-2 relative">
                <i class="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2" style="color: color-mix(in srgb, var(--text) 45%, transparent);"></i>
                <input class="input pl-11" placeholder="Search campus tools…" />
              </div>
            </div>
          </div>

          <div class="grid gap-4">
            <div class="flex items-center justify-between gap-4">
              <h2 class="text-sm font-black uppercase tracking-widest" style="color: var(--muted);">Quick actions</h2>
            </div>

            <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              ${quickAction('Timetable', 'fa-calendar-check', '#schedule', 'var(--accent)')}
              ${quickAction('Notices', 'fa-bullhorn', '#tickets', 'var(--accent-secondary)')}
              ${quickAction('Library', 'fa-book', '#resources', 'var(--accent)')}
              ${quickAction('Campus Map', 'fa-map-location-dot', '#dashboard', 'var(--accent-secondary)')}
              ${quickAction('GPA Tools', 'fa-chart-line', '#dashboard', 'var(--accent)')}
            </div>
          </div>

          <div class="grid gap-4">
            <h2 class="text-sm font-black uppercase tracking-widest" style="color: var(--muted);">Today</h2>
            <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              ${statCard('BUS', '2 mins', 'fa-bus', 'Next shuttle departs soon', 'var(--accent-secondary)')}
              ${statCard('NEXT CLASS', '10:30 AM', 'fa-clock', 'CS Lecture • Hall B2', 'var(--accent)')}
              ${statCard('LIBRARY', 'Open', 'fa-building-columns', 'Seats available', 'var(--accent)')}
              ${statCard('NOTICE', '3', 'fa-circle-info', 'New updates posted', 'var(--accent-secondary)')}
              ${statCard('FOCUS PLAN', '60 min', 'fa-bullseye', 'Deep work session', 'var(--accent)')}
            </div>
          </div>

          <div class="grid gap-4 lg:grid-cols-3">
            <div class="lg:col-span-2 card shadow-soft p-6 sm:p-7">
              <div class="flex items-center justify-between">
                <h2 class="text-sm font-black uppercase tracking-widest" style="color: var(--muted);">Announcements</h2>
                <span class="chip" style="border-color: color-mix(in srgb, var(--accent) 25%, var(--border));">
                  <i class="fa-solid fa-bell" style="color: var(--accent);"></i>
                  Latest
                </span>
              </div>

              <div class="mt-4 grid gap-3">
                ${announcement('Library hours extended', 'Open until 10 PM this week for exam season.', 'fa-book')}
                ${announcement('Maintenance notice', 'Wi‑Fi upgrades in Block A tomorrow 2–4 PM.', 'fa-screwdriver-wrench')}
                ${announcement('New resources added', 'Check the catalogue for newly available equipment.', 'fa-boxes-stacked')}
              </div>
            </div>

            <div class="card shadow-soft p-6 sm:p-7">
              <h2 class="text-sm font-black uppercase tracking-widest" style="color: var(--muted);">Shortcuts</h2>
              <div class="mt-4 grid gap-2">
                ${shortcut('Resources catalogue', 'fa-cubes', '#resources')}
                ${shortcut('My bookings', 'fa-calendar-days', '#bookings')}
                ${shortcut('Support tickets', 'fa-life-ring', '#tickets')}
                ${shortcut('Settings', 'fa-gear', '#settings')}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
}

function quickAction(title: string, icon: string, href: string, iconColor: string) {
  return `
    <a href="${href}" class="card hover-card ring-soft p-4">
      <div class="flex items-center gap-3">
        <div class="inline-flex h-10 w-10 items-center justify-center" style="border-radius: 16px; background: color-mix(in srgb, var(--text) 6%, transparent); border: 1px solid var(--border);">
          <i class="fa-solid ${icon}" style="color: ${iconColor};"></i>
        </div>
        <div>
          <div class="text-sm font-black" style="color: var(--text);">${title}</div>
          <div class="text-xs" style="color: var(--muted);">Open</div>
        </div>
      </div>
    </a>
  `
}

function statCard(title: string, value: string, icon: string, note: string, iconColor: string) {
  return `
    <div class="card hover-card ring-soft p-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="text-xs font-black uppercase tracking-widest" style="color: var(--muted);">${title}</div>
          <div class="mt-2 text-2xl font-black tracking-tight" style="color: var(--text);">${value}</div>
        </div>
        <div class="inline-flex h-10 w-10 items-center justify-center" style="border-radius: 16px; background: color-mix(in srgb, var(--text) 6%, transparent); border: 1px solid var(--border);">
          <i class="fa-solid ${icon}" style="color: ${iconColor};"></i>
        </div>
      </div>
      <div class="mt-3 text-xs" style="color: var(--muted);">${note}</div>
    </div>
  `
}

function announcement(title: string, desc: string, icon: string) {
  return `
    <div class="card ring-soft p-4">
      <div class="flex items-start gap-3">
        <div class="inline-flex h-10 w-10 items-center justify-center" style="border-radius: 16px; background: color-mix(in srgb, var(--accent) 14%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 22%, var(--border));">
          <i class="fa-solid ${icon}" style="color: var(--accent);"></i>
        </div>
        <div>
          <div class="text-sm font-black" style="color: var(--text);">${title}</div>
          <div class="mt-1 text-sm" style="color: var(--muted);">${desc}</div>
        </div>
      </div>
    </div>
  `
}

function shortcut(title: string, icon: string, href: string) {
  return `
    <a href="${href}" class="card hover-card ring-soft p-4">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <i class="fa-solid ${icon}" style="color: var(--accent);"></i>
          <span class="text-sm font-black" style="color: var(--text);">${title}</span>
        </div>
        <i class="fa-solid fa-arrow-right" style="color: var(--muted);"></i>
      </div>
    </a>
  `
}
