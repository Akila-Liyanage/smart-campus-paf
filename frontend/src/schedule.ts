export function createSchedulePage() {
  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div class="card shadow-soft p-6 sm:p-8">
          <div class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black uppercase tracking-widest" style="background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--text); border: 1px solid color-mix(in srgb, var(--accent) 30%, var(--border));">
            <i class="fa-solid fa-calendar-days"></i>
            Schedule
          </div>

          <h1 class="mt-4 text-3xl sm:text-4xl font-black tracking-tight" style="color: var(--text);">Your schedule</h1>
          <p class="mt-2 text-sm sm:text-base" style="color: var(--muted);">
            This section is ready for timetable and upcoming class details.
          </p>

          <div class="mt-6 grid gap-3 sm:grid-cols-2">
            <div class="card p-4">
              <div class="text-sm font-black" style="color: var(--text);">Next class</div>
              <div class="mt-1 text-sm" style="color: var(--muted);">Connect this to your timetable data.</div>
            </div>
            <div class="card p-4">
              <div class="text-sm font-black" style="color: var(--text);">Today</div>
              <div class="mt-1 text-sm" style="color: var(--muted);">A clean view for daily sessions.</div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
}
