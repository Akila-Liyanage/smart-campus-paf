import { loadAuth, type AuthResponse } from './api'

type AdminCheck = {
  isAdmin: boolean
  displayName: string
}

function getAdminCheck(): AdminCheck {
  const auth = loadAuth()
  const username = (auth?.username || '').trim().toLowerCase()
  const email = (auth?.email || '').trim().toLowerCase()

  // NOTE: Backend currently returns no role.
  // Adjust these rules to match your real admin identity.
  const isAdmin = username === 'admin' || email === 'admin@campus.com'
  const displayName = (auth?.username || auth?.email || 'Admin').trim()

  return { isAdmin, displayName }
}

export function createAdminDashboardPage() {
  const { isAdmin, displayName } = getAdminCheck()

  if (!isAdmin) {
    return `
      <main class="pt-24">
        <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
            <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Admin</div>
            <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Access denied</h1>
            <p class="mt-3 text-slate-300 leading-relaxed max-w-2xl">
              This area is for admins only. Please login with an admin account.
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a class="btn btn-primary" href="#login">Go to Login</a>
              <a class="btn btn-outline" href="#dashboard">Back to Dashboard</a>
            </div>
            <div class="mt-6 text-xs text-slate-400">
              Admin rule is currently: username <span class="font-semibold text-slate-200">admin</span> OR email <span class="font-semibold text-slate-200">admin@campus.com</span>.
              You can change this in <span class="font-semibold text-slate-200">src/admin.ts</span>.
            </div>
          </div>
        </section>
      </main>
    `
  }

  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Admin Dashboard</div>
              <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Welcome, ${escapeHtml(displayName)}</h1>
              <p class="mt-3 text-slate-300 leading-relaxed max-w-2xl">
                Manage students, assets, bookings, and support tickets.
              </p>
            </div>
            <div class="flex gap-2">
              <a class="btn btn-outline" href="#dashboard">Student View</a>
              <a class="btn btn-primary" href="#resources">View Resources</a>
            </div>
          </div>

          <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            ${metricCard('Users', 'Manage student accounts', 'Open', '#dashboard')}
            ${metricCard('Facilities', 'Assets & facilities inventory', 'Open', '#resources')}
            ${metricCard('Bookings', 'Approve or review bookings', 'Open', '#bookings')}
            ${metricCard('Tickets', 'Handle support requests', 'Open', '#tickets')}
          </div>

          <div class="mt-8 grid gap-4 lg:grid-cols-2">
            ${panel(
              'Quick actions',
              `<div class="grid gap-3">
                <a class="btn btn-outline w-full" href="#resources">Add / update facility</a>
                <a class="btn btn-outline w-full" href="#tickets">Review new tickets</a>
                <a class="btn btn-outline w-full" href="#bookings">View pending bookings</a>
              </div>`
            )}
            ${panel(
              'System status',
              `<div class="grid gap-3 text-sm text-slate-300">
                <div class="flex items-center justify-between card p-4 ring-soft"><span>API Base</span><span class="font-black text-slate-100">http://localhost:8080</span></div>
                <div class="flex items-center justify-between card p-4 ring-soft"><span>Mode</span><span class="font-black text-slate-100">Admin</span></div>
              </div>`
            )}
          </div>
        </div>
      </section>
    </main>
  `
}

function metricCard(title: string, desc: string, action: string, href: string) {
  return `
    <a href="${href}" class="card p-6 ring-soft hover:bg-white/10 transition-colors">
      <div class="text-sm font-black text-white">${title}</div>
      <div class="mt-2 text-sm text-slate-300">${desc}</div>
      <div class="mt-4 inline-flex text-xs font-black text-indigo-300">${action} →</div>
    </a>
  `
}

function panel(title: string, innerHtml: string) {
  return `
    <div class="card p-6 ring-soft">
      <div class="text-sm font-black text-white">${title}</div>
      <div class="mt-4">${innerHtml}</div>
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

export function isAdminUser(auth: AuthResponse | null, usernameOrEmail?: string) {
  const username = (auth?.username || '').trim().toLowerCase()
  const email = (auth?.email || '').trim().toLowerCase()
  const input = (usernameOrEmail || '').trim().toLowerCase()

  return username === 'admin' || email === 'admin@campus.com' || input === 'admin' || input === 'admin@campus.com'
}
