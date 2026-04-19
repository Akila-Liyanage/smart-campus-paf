import { getJson, loadAuth, patchJson } from './api'
import { initTicketComments, renderCommentsShell } from './ticketComments'

type MaintenanceTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REJECTED'

type MaintenanceTicketResponse = {
  id: number
  category: string
  priority: string
  status: MaintenanceTicketStatus
  resourceLocation: string
  contactNumber: string
  description: string
  adminReply: string | null
  resolutionNotes: string | null
  hasPhoto: boolean
  photoOriginalName: string | null
  createdAt: string | null
  updatedAt: string | null
}

export function createTechnicianDashboardPage() {
  const auth = loadAuth()
  const displayName = (auth?.username || auth?.email || 'Technician').trim()
  const isTech = auth?.role === 'TECHNICIAN'

  if (!auth?.userId) {
    return accessDenied('Please login to access the technician dashboard.')
  }

  if (!isTech) {
    return accessDenied('This area is for technicians only.')
  }

  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Technician</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Welcome, ${escapeHtml(displayName)}</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-3xl">Work the maintenance queue by moving tickets from OPEN → IN_PROGRESS → RESOLVED.</p>

          <div class="mt-8 flex flex-wrap items-center justify-between gap-3">
            <div class="text-sm text-slate-300">Queue</div>
            <button id="tech-refresh" class="btn btn-outline" type="button">Refresh</button>
          </div>

          <div id="tech-error" class="hidden mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
          <div id="tech-empty" class="hidden mt-6 text-sm text-slate-300">No tickets found.</div>
          <div id="tech-list" class="mt-6 grid gap-3"></div>
        </div>
      </section>
    </main>
  `
}

export function initTechnicianDashboardPage() {
  const auth = loadAuth()
  const technicianUserId = auth?.userId || null

  const listEl = document.getElementById('tech-list')
  const emptyEl = document.getElementById('tech-empty')
  const errorEl = document.getElementById('tech-error')
  const refreshBtn = document.getElementById('tech-refresh') as HTMLButtonElement | null

  if (!listEl || !emptyEl || !errorEl) return
  if (!technicianUserId || auth?.role !== 'TECHNICIAN') return

  const showError = (msg: string) => {
    errorEl.textContent = msg
    errorEl.classList.remove('hidden')
  }
  const clearError = () => {
    errorEl.classList.add('hidden')
    errorEl.textContent = ''
  }

  const render = (items: MaintenanceTicketResponse[]) => {
    listEl.innerHTML = items.map(renderTicket).join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)

    initTicketComments(
      listEl,
      items.map((t) => t.id),
      technicianUserId,
      false,
      showError
    )

    if (listEl.dataset.techWired === '1') return
    listEl.dataset.techWired = '1'
    listEl.addEventListener('click', async (e) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('button[data-tech-action]')
      if (!btn) return

      const ticketId = Number(btn.dataset.ticketId || '')
      if (!ticketId) return

      const notesEl = listEl.querySelector<HTMLTextAreaElement>(`textarea[data-notes-for="${ticketId}"]`)
      const notes = (notesEl?.value || '').trim()

      const action = String(btn.dataset.techAction || '')
      const next = String(btn.dataset.nextStatus || '').trim() as MaintenanceTicketStatus

      btn.disabled = true
      try {
        if (action === 'status') {
          if (!next) return
          await patchJson(`/maintenance-tickets/${ticketId}/technician?technicianUserId=${technicianUserId}`, {
            status: next,
            adminReply: null,
            resolutionNotes: notes || null,
          })
        }

        if (action === 'notes') {
          await patchJson(`/maintenance-tickets/${ticketId}/technician?technicianUserId=${technicianUserId}`, {
            status: null,
            adminReply: null,
            resolutionNotes: notes || null,
          })
        }
        await load()
      } catch (err) {
        showError(err instanceof Error ? err.message : 'Failed to update ticket')
      } finally {
        btn.disabled = false
      }
    })
  }

  const load = async () => {
    clearError()
    emptyEl.classList.add('hidden')
    try {
      const params = new URLSearchParams()
      params.set('technician', 'true')
      params.set('userId', String(technicianUserId))
      const items = await getJson<MaintenanceTicketResponse[]>(`/maintenance-tickets?${params.toString()}`)
      render(items)
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to load tickets')
      render([])
    }
  }

  refreshBtn?.addEventListener('click', () => void load())
  void load()
}

function renderTicket(t: MaintenanceTicketResponse) {
  const actions = technicianNextStatuses(t.status)
    .map(
      (s) =>
        `<button class="btn btn-outline" type="button" data-tech-action="status" data-ticket-id="${t.id}" data-next-status="${s}">${escapeHtml(
          s
        )}</button>`
    )
    .join('')

  const notesValue = t.resolutionNotes ? escapeHtml(t.resolutionNotes) : ''

  return `
    <div class="card p-6 ring-soft">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div class="text-sm font-black text-white">Ticket #${t.id}</div>
          <div class="mt-1 text-sm text-slate-300">${escapeHtml(t.category)} • ${escapeHtml(t.priority)} • ${escapeHtml(t.resourceLocation)}</div>
        </div>
        <div class="chip">${escapeHtml(t.status)}</div>
      </div>

      <div class="mt-3 text-sm text-slate-200 whitespace-pre-wrap">${escapeHtml(t.description)}</div>
      <div class="mt-3 text-xs text-slate-400">Contact: <span class="text-slate-200 font-semibold">${escapeHtml(t.contactNumber)}</span></div>

      <div class="mt-4 grid gap-2">
        <div class="text-xs font-black text-slate-300">Resolution notes</div>
        <textarea class="input" rows="3" data-notes-for="${t.id}" placeholder="Add resolution notes...">${notesValue}</textarea>
        <div class="flex justify-end">
          <button class="btn btn-primary" type="button" data-tech-action="notes" data-ticket-id="${t.id}">Save notes</button>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        ${actions || '<div class="text-xs text-slate-400">No actions available.</div>'}
      </div>

      ${renderCommentsShell(t.id)}
    </div>
  `
}

function technicianNextStatuses(status: MaintenanceTicketStatus): MaintenanceTicketStatus[] {
  if (status === 'OPEN') return ['IN_PROGRESS']
  if (status === 'IN_PROGRESS') return ['RESOLVED']
  return []
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function accessDenied(message: string) {
  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Technician</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Access denied</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-2xl">${escapeHtml(message)}</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <a class="btn btn-primary" href="#login">Go to Login</a>
            <a class="btn btn-outline" href="#home">Back to Home</a>
          </div>
        </div>
      </section>
    </main>
  `
}
