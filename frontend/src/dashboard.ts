export function createDashboardPage() {
  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Dashboard</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Your student dashboard</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-2xl">
            Quick access to your campus tools and shortcuts.
          </p>

          <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            ${card('Resources', 'View facilities and assets', '#resources')}
            ${card('My Bookings', 'Your active and past bookings', '#bookings')}
            ${card('Tickets', 'My tickets and support requests', '#tickets')}
            ${card('Account', 'Login and profile settings', '#login')}
          </div>
        </div>
      </section>
    </main>
  `
}

function card(title: string, desc: string, href: string) {
  return `
    <a href="${href}" class="card p-5 ring-soft hover:bg-white/10 transition-colors">
      <div class="text-sm font-black text-white">${title}</div>
      <div class="mt-2 text-sm text-slate-300">${desc}</div>
      <div class="mt-4 inline-flex text-xs font-black text-indigo-300">Open →</div>
    </a>
  `
}
