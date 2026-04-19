import { getJson, loadAuth } from './api'

type MaintenanceCategory = 'ELECTRICAL' | 'PLUMBING' | 'IT_EQUIPMENT'
type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
type MaintenanceTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REJECTED'

type MaintenanceTicketResponse = {
  id: number
  userId: number
  username: string | null
  userEmail: string | null
  category: MaintenanceCategory
  priority: MaintenancePriority
  status: MaintenanceTicketStatus
  resourceLocation: string
  contactNumber: string
  description: string
  adminReply: string | null
  hasPhoto: boolean
  photoOriginalName: string | null
  createdAt: string | null
  updatedAt: string | null
}

let liveTimer: number | null = null

export function createProfilePage() {
  const auth = loadAuth()
  const isAuthed = Boolean(auth && auth.success)
  const displayName = (auth?.username || auth?.email || 'Student').trim()

  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Profile</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">${escapeHtml(displayName)}</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-3xl">
            View your raised maintenance tickets. Status updates refresh automatically.
          </p>

          <div id="profile-auth-warning" class="${isAuthed ? 'hidden' : ''} mt-8 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900"></div>

          <div class="mt-10 grid gap-6">
            <div class="card p-6 ring-soft">
              <div class="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div class="text-sm font-black text-white">My raised tickets</div>
                  <div class="mt-1 text-sm text-slate-300">Live refresh every 5 seconds</div>
                </div>
                <div class="flex gap-2">
                  <a class="btn btn-outline" href="#tickets">Raise a ticket</a>
                  <button id="profile-refresh" class="btn btn-outline" type="button">Refresh</button>
                </div>
              </div>

              <div class="mt-4 flex items-center justify-between gap-3 flex-wrap">
                <div id="profile-last-updated" class="text-xs text-slate-400"></div>
                <div class="text-xs text-slate-400">Tip: Use the Tickets page for attachments</div>
              </div>

              <div id="profile-tickets-list" class="mt-6 grid gap-3"></div>
              <div id="profile-tickets-empty" class="hidden mt-6 text-sm text-slate-300">No tickets yet.</div>
              <div id="profile-tickets-error" class="hidden mt-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
}

export function initProfilePage() {
  stopProfileLiveUpdates()

  const auth = loadAuth()
  const userId = auth?.userId || null

  const warning = document.getElementById('profile-auth-warning')
  const listEl = document.getElementById('profile-tickets-list')
  const emptyEl = document.getElementById('profile-tickets-empty')
  const errorEl = document.getElementById('profile-tickets-error')
  const refreshBtn = document.getElementById('profile-refresh') as HTMLButtonElement | null
  const lastUpdated = document.getElementById('profile-last-updated')

  if (!warning || !listEl || !emptyEl || !errorEl || !lastUpdated) return

  const showError = (msg: string) => {
    errorEl.textContent = msg
    errorEl.classList.remove('hidden')
  }

  const clearError = () => {
    errorEl.classList.add('hidden')
    errorEl.textContent = ''
  }

  const renderList = (items: MaintenanceTicketResponse[]) => {
    listEl.innerHTML = items.map(renderTicketRow).join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)
  }

  const setLastUpdated = () => {
    lastUpdated.textContent = `Last updated: ${new Date().toLocaleTimeString()}`
  }

  const load = async () => {
    clearError()
    emptyEl.classList.add('hidden')

    if (!userId) {
      warning.textContent = 'Please login to view your profile and raised tickets.'
      warning.classList.remove('hidden')
      renderList([])
      return
    }

    warning.classList.add('hidden')
    warning.textContent = ''

    try {
      const params = new URLSearchParams()
      params.set('admin', 'false')
      params.set('userId', String(userId))

      const items = await getJson<MaintenanceTicketResponse[]>(`/maintenance-tickets?${params.toString()}`)
      renderList(items)
      setLastUpdated()
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to load tickets')
      renderList([])
    }
  }

  refreshBtn?.addEventListener('click', () => void load())

  void load()

  // Live refresh
  liveTimer = window.setInterval(() => void load(), 5000)
  window.addEventListener(
    'hashchange',
    () => {
      stopProfileLiveUpdates()
    },
    { once: true }
  )
}

function stopProfileLiveUpdates() {
  if (liveTimer != null) {
    window.clearInterval(liveTimer)
    liveTimer = null
  }
}

function renderTicketRow(t: MaintenanceTicketResponse) {
  const reply = t.adminReply
    ? `<div class="mt-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-slate-200"><div class="text-xs font-black text-slate-300">Admin reply</div><div class="mt-1">${escapeHtml(t.adminReply)}</div></div>`
    : ''

  const updated = t.updatedAt ? new Date(t.updatedAt).toLocaleString() : ''

  return `
    <div class="card p-6 ring-soft">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div class="text-sm font-black text-white">Ticket #${t.id}</div>
          <div class="mt-1 text-sm text-slate-300">${escapeHtml(prettyCategory(t.category))} • ${escapeHtml(t.priority)} • ${escapeHtml(t.resourceLocation)}</div>
        </div>
        <div class="chip">${escapeHtml(t.status)}</div>
      </div>

      <div class="mt-3 text-sm text-slate-200 whitespace-pre-wrap">${escapeHtml(t.description)}</div>
      ${reply}
      ${updated ? `<div class="mt-3 text-xs text-slate-400">Updated: <span class="text-slate-200 font-semibold">${escapeHtml(updated)}</span></div>` : ''}
    </div>
  `
}

function prettyCategory(c: MaintenanceCategory) {
  if (c === 'IT_EQUIPMENT') return 'IT Equipment'
  return c.charAt(0) + c.slice(1).toLowerCase()
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
