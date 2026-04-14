import { clearAuth, getJson, loadAuth, postJson, type AuthResponse } from './api'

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
  const isAdmin = auth?.role === 'ADMIN' || username === 'admin' || email === 'admin@campus.com'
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
        <div class="grid gap-6 lg:grid-cols-[18rem_1fr] items-start">
          <aside class="card p-6 ring-soft">
            <div class="text-sm font-black text-white">Next Level Admin</div>
            <div class="mt-1 text-xs text-slate-400">Signed in as <span class="font-semibold text-slate-200">${escapeHtml(
              displayName
            )}</span></div>

            <div class="mt-6 grid gap-2">
              <a class="btn btn-outline w-full flex items-center justify-between" href="#resources">
                <span>Facilities</span>
                <span aria-hidden="true">→</span>
              </a>
              <a class="btn btn-outline w-full flex items-center justify-between" href="#bookings">
                <span>Booking</span>
                <span aria-hidden="true">→</span>
              </a>
              <a class="btn btn-outline w-full flex items-center justify-between" href="#tickets">
                <span>Tickets</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>

            <div class="mt-6 pt-6" style="border-top: 1px solid var(--border);">
              <button id="admin-logout" class="btn btn-outline w-full" type="button">Logout</button>
            </div>
          </aside>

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

            <div class="mt-8 flex flex-wrap gap-2">
              <button class="btn btn-outline" type="button" data-admin-tab="overview">Overview</button>
              <button class="btn btn-outline" type="button" data-admin-tab="technicians">Technicians</button>
            </div>

            <div id="admin-tab-overview" class="mt-10">
              <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

            <div id="admin-tab-technicians" class="hidden mt-10">
              <div class="grid gap-4 lg:grid-cols-2">
                ${panel(
                  'Add technician',
                  `
                    <form id="admin-tech-form" class="grid gap-3">
                      <div class="grid gap-2">
                        <label class="text-sm font-bold text-slate-200" for="tech-username">Username</label>
                        <input id="tech-username" name="username" class="input" placeholder="e.g., tech01" required />
                      </div>
                      <div class="grid gap-2">
                        <label class="text-sm font-bold text-slate-200" for="tech-email">Email</label>
                        <input id="tech-email" name="email" class="input" type="email" placeholder="e.g., tech01@campus.com" required />
                      </div>
                      <div class="grid gap-2">
                        <label class="text-sm font-bold text-slate-200" for="tech-password">Password</label>
                        <input id="tech-password" name="password" class="input" type="password" placeholder="Set a password" required />
                      </div>

                      <div id="admin-tech-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                      <div id="admin-tech-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                      <button id="admin-tech-submit" class="btn btn-primary" type="submit">Create technician</button>
                    </form>
                  `
                )}
                ${panel(
                  'Technicians',
                  `
                    <div class="flex items-center justify-between gap-3">
                      <div class="text-sm text-slate-300">Registered technician accounts</div>
                      <button id="admin-tech-refresh" class="btn btn-outline" type="button">Refresh</button>
                    </div>
                    <div id="admin-tech-list" class="mt-4 grid gap-2"></div>
                    <div id="admin-tech-empty" class="hidden mt-4 text-sm text-slate-300">No technicians found.</div>
                  `
                )}
              </div>
            </div>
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

  return (
    auth?.role === 'ADMIN' || username === 'admin' || email === 'admin@campus.com' || input === 'admin' || input === 'admin@campus.com'
  )
}

type TechnicianUser = {
  id: number
  username: string
  email: string
}

export function initAdminDashboardPage() {
  const auth = loadAuth()
  const adminUserId = auth?.userId || null

  if (!adminUserId) return
  if (!(auth?.role === 'ADMIN' || isAdminUser(auth))) return

  const overview = document.getElementById('admin-tab-overview')
  const technicians = document.getElementById('admin-tab-technicians')

  const logoutBtn = document.getElementById('admin-logout') as HTMLButtonElement | null
  logoutBtn?.addEventListener('click', () => {
    clearAuth()
    window.dispatchEvent(new Event('auth:changed'))
    window.location.hash = '#home'
  })

  const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-admin-tab]'))
  const setTab = (tab: 'overview' | 'technicians') => {
    overview?.classList.toggle('hidden', tab !== 'overview')
    technicians?.classList.toggle('hidden', tab !== 'technicians')

    tabButtons.forEach((b) => {
      const isActive = b.dataset.adminTab === tab
      b.classList.toggle('btn-primary', isActive)
      b.classList.toggle('btn-outline', !isActive)
    })
  }

  tabButtons.forEach((b) => {
    b.addEventListener('click', () => {
      const tab = (b.dataset.adminTab || 'overview') as 'overview' | 'technicians'
      setTab(tab)
      if (tab === 'technicians') void loadTechnicians()
    })
  })

  const form = document.getElementById('admin-tech-form') as HTMLFormElement | null
  const errorEl = document.getElementById('admin-tech-error')
  const successEl = document.getElementById('admin-tech-success')
  const submitBtn = document.getElementById('admin-tech-submit') as HTMLButtonElement | null
  const refreshBtn = document.getElementById('admin-tech-refresh') as HTMLButtonElement | null
  const listEl = document.getElementById('admin-tech-list')
  const emptyEl = document.getElementById('admin-tech-empty')

  const showError = (msg: string) => {
    if (!errorEl) return
    if (successEl) successEl.classList.add('hidden')
    errorEl.textContent = msg
    errorEl.classList.remove('hidden')
  }
  const showSuccess = (msg: string) => {
    if (!successEl) return
    if (errorEl) errorEl.classList.add('hidden')
    successEl.textContent = msg
    successEl.classList.remove('hidden')
  }
  const clearMessages = () => {
    errorEl?.classList.add('hidden')
    successEl?.classList.add('hidden')
    if (errorEl) errorEl.textContent = ''
    if (successEl) successEl.textContent = ''
  }

  const renderTechs = (items: TechnicianUser[]) => {
    if (!listEl || !emptyEl) return
    listEl.innerHTML = items
      .map(
        (u) =>
          `<div class="card p-4 ring-soft flex items-center justify-between gap-3">
            <div>
              <div class="text-sm font-black text-white">${escapeHtml(u.username || '')}</div>
              <div class="text-xs text-slate-400">${escapeHtml(u.email || '')}</div>
            </div>
            <div class="chip">TECHNICIAN</div>
          </div>`
      )
      .join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)
  }

  const loadTechnicians = async () => {
    clearMessages()
    try {
      const items = await getJson<TechnicianUser[]>(`/admin/technicians?adminUserId=${adminUserId}`)
      renderTechs(items)
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to load technicians')
      renderTechs([])
    }
  }

  refreshBtn?.addEventListener('click', () => void loadTechnicians())

  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    clearMessages()

    const fd = new FormData(form)
    const username = String(fd.get('username') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const password = String(fd.get('password') || '')

    if (!username || !email || !password) {
      showError('Please fill in all fields.')
      return
    }

    if (submitBtn) {
      submitBtn.disabled = true
      submitBtn.textContent = 'Creating…'
    }

    try {
      await postJson(`/admin/technicians?adminUserId=${adminUserId}`, { username, email, password })
      showSuccess('Technician created successfully.')
      form.reset()
      await loadTechnicians()
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to create technician')
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false
        submitBtn.textContent = 'Create technician'
      }
    }
  })

  setTab('overview')
}
