export function createResourcesPage() {
  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Resources</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Facilities and assets</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-2xl">
            View facilities and assets available on campus.
          </p>

          <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            ${tile('Study rooms', 'Find and book study spaces')}
            ${tile('Labs & equipment', 'Check availability for lab assets')}
            ${tile('Sports facilities', 'Grounds, courts, and schedules')}
          </div>
        </div>
      </section>
    </main>
  `
}

function tile(title: string, desc: string) {
  return `
    <div class="card p-6 ring-soft">
      <div class="text-sm font-black text-white">${title}</div>
      <div class="mt-2 text-sm text-slate-300">${desc}</div>
    </div>
  `
}
