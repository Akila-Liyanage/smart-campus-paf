import { getJson, loadAuth, patchJson, postForm } from './api'
import { isAdminUser } from './admin'
import { initTicketComments, renderCommentsShell } from './ticketComments'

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

  assignedTechnicianId: number | null
  assignedTechnicianName: string | null
  assignedTechnicianEmail: string | null

  resolutionNotes: string | null

  hasPhoto: boolean
  photoOriginalName: string | null
  createdAt: string | null
  updatedAt: string | null
}

type TechnicianUser = {
  id: number
  username: string
  email: string
}

type ResourceResponse = {
  id: number
  name: string
  location: string
}

export function createTicketsPage() {
  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Maintenance</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Maintenance tickets</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-3xl">
            Raise a maintenance request for Electrical, Plumbing, or IT Equipment. Admin workflow: OPEN → IN_PROGRESS → RESOLVED → CLOSED (or REJECTED).
          </p>

          <div id="tickets-auth-warning" class="hidden mt-8 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900"></div>

          <div class="mt-10 grid gap-6 lg:grid-cols-5">
            <div class="lg:col-span-2">
              <div class="card p-6 ring-soft">
                <div class="text-sm font-black text-white">Raise a ticket</div>
                <div class="mt-1 text-sm text-slate-300">Add location, contact number, priority, and optionally a photo.</div>

                <form id="ticket-create-form" class="mt-5 grid gap-3">
                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="tk-category">Category</label>
                    <select id="tk-category" name="category" class="input" required>
                      <option value="ELECTRICAL">Electrical</option>
                      <option value="PLUMBING">Plumbing</option>
                      <option value="IT_EQUIPMENT">IT Equipment</option>
                    </select>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="tk-priority">Priority</label>
                    <select id="tk-priority" name="priority" class="input" required>
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="URGENT">URGENT</option>
                    </select>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="tk-location">Resource location</label>
                    <select id="tk-location" name="resourceLocation" class="input" required>
                      <option value="">Select a resource…</option>
                      <option value="" disabled>Loading…</option>
                    </select>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="tk-contact">Contact number</label>
                    <input
                      id="tk-contact"
                      name="contactNumber"
                      class="input"
                      type="text"
                      inputmode="numeric"
                      pattern="[0-9]{10}"
                      minlength="10"
                      maxlength="10"
                      autocomplete="tel"
                      placeholder="e.g., 0771234567"
                      required
                    />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="tk-desc">Description</label>
                    <textarea id="tk-desc" name="description" class="input" rows="4" placeholder="Describe the issue clearly" required></textarea>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="tk-photo">Photo (optional)</label>
                    <input id="tk-photo" name="photo" class="input" type="file" accept="image/*" />
                    <div class="text-xs text-slate-400">Accepted: png/jpg/jpeg/gif/webp</div>
                  </div>

                  <div id="ticket-create-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="ticket-create-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <button id="ticket-create-submit" class="btn btn-primary w-full" type="submit">Submit ticket</button>
                </form>
              </div>
            </div>

            <div class="lg:col-span-3">
              <div class="card p-6 ring-soft">
                <div class="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div id="tickets-title" class="text-sm font-black text-white">My tickets</div>
                    <div class="mt-1 text-sm text-slate-300">Track status and admin replies</div>
                  </div>
                  <button id="tickets-refresh" class="btn btn-outline" type="button">Refresh</button>
                </div>

                <form id="tickets-filter-form" class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <select class="input" name="status">
                    <option value="">All status</option>
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                  <select class="input" name="category">
                    <option value="">All categories</option>
                    <option value="ELECTRICAL">Electrical</option>
                    <option value="PLUMBING">Plumbing</option>
                    <option value="IT_EQUIPMENT">IT Equipment</option>
                  </select>
                  <select class="input" name="priority">
                    <option value="">All priority</option>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                  <button class="btn btn-primary" type="submit">Apply</button>
                </form>

                <div id="tickets-list" class="mt-6 grid gap-3"></div>
                <div id="tickets-empty" class="hidden mt-6 text-sm text-slate-300">No tickets found.</div>
                <div id="tickets-error" class="hidden mt-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
}

export function initTicketsPage() {
  const auth = loadAuth()
  const userId = auth?.userId || null
  const admin = auth?.role === 'ADMIN' || isAdminUser(auth, auth?.username || auth?.email || '')

  const warning = document.getElementById('tickets-auth-warning')
  const createForm = document.getElementById('ticket-create-form') as HTMLFormElement | null
  const createError = document.getElementById('ticket-create-error')
  const createSuccess = document.getElementById('ticket-create-success')
  const createSubmit = document.getElementById('ticket-create-submit') as HTMLButtonElement | null
  const resourceSelect = document.getElementById('tk-location') as HTMLSelectElement | null

  const listEl = document.getElementById('tickets-list')
  const emptyEl = document.getElementById('tickets-empty')
  const errorEl = document.getElementById('tickets-error')
  const refreshBtn = document.getElementById('tickets-refresh') as HTMLButtonElement | null
  const filterForm = document.getElementById('tickets-filter-form') as HTMLFormElement | null
  const title = document.getElementById('tickets-title')

  if (!warning || !createForm || !createError || !createSuccess || !createSubmit || !resourceSelect) return
  if (!listEl || !emptyEl || !errorEl || !filterForm || !title) return

  title.textContent = admin ? 'All tickets (admin)' : 'My tickets'

  const showWarning = (msg: string) => {
    warning.textContent = msg
    warning.classList.remove('hidden')
  }
  const clearWarning = () => {
    warning.classList.add('hidden')
    warning.textContent = ''
  }
  const showError = (msg: string) => {
    errorEl.textContent = msg
    errorEl.classList.remove('hidden')
  }
  const clearError = () => {
    errorEl.classList.add('hidden')
    errorEl.textContent = ''
  }

  const renderList = (items: MaintenanceTicketResponse[]) => {
    listEl.innerHTML = items.map((t) => renderTicketCard(t, admin, technicians)).join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)
    wireTicketActions(listEl, admin, userId, load, showError)

    if (userId) {
      initTicketComments(
        listEl,
        items.map((t) => t.id),
        userId,
        admin,
        showError
      )
    }
  }

  let technicians: TechnicianUser[] = []

  const loadTechnicians = async () => {
    if (!admin || !userId) return
    try {
      technicians = await getJson<TechnicianUser[]>(`/admin/technicians?adminUserId=${userId}`)
    } catch {
      technicians = []
    }
  }

  const loadResources = async () => {
    // Tickets store a free-text `resourceLocation`, but we want users to pick from ACTIVE resources.
    // We store a friendly label ("Name • Location") in the ticket.
    try {
      const items = await getJson<ResourceResponse[]>('/resources?status=ACTIVE')
      resourceSelect.innerHTML = `
        <option value="">Select a resource…</option>
        ${items
          .map((r) => {
            const label = `${r.name} • ${r.location}`
            return `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`
          })
          .join('')}
      `
      resourceSelect.disabled = !userId
    } catch {
      resourceSelect.innerHTML = `<option value="">Failed to load resources</option>`
      resourceSelect.disabled = true
      // Keep submit disabled if user can't choose a valid resource.
      createSubmit.disabled = true
      createError.textContent = 'Cannot load resources. Please ensure the backend is running and try again.'
      createError.classList.remove('hidden')
    }
  }

  const load = async () => {
    clearError()
    emptyEl.classList.add('hidden')

    if (!userId) {
      renderList([])
      return
    }

    const fd = new FormData(filterForm)
    const params = new URLSearchParams()
    params.set('admin', String(admin))
    params.set('userId', String(userId))

    const status = String(fd.get('status') || '').trim()
    const category = String(fd.get('category') || '').trim()
    const priority = String(fd.get('priority') || '').trim()

    if (status) params.set('status', status)
    if (category) params.set('category', category)
    if (priority) params.set('priority', priority)

    try {
      await loadTechnicians()
      const items = await getJson<MaintenanceTicketResponse[]>(`/maintenance-tickets?${params.toString()}`)
      renderList(items)
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to load tickets')
      renderList([])
    }
  }

  if (!userId) {
    showWarning('Please login to raise and view maintenance tickets.')
    createSubmit.disabled = true
    resourceSelect.disabled = true
  } else {
    clearWarning()
  }

  void loadResources()

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault()
    void load()
  })

  // In embedded admin tabs, form submit can be finicky depending on surrounding markup.
  // Always reload when a filter changes.
  filterForm.addEventListener('change', () => {
    void load()
  })

  refreshBtn?.addEventListener('click', () => void load())

  const contactInput = document.getElementById('tk-contact') as HTMLInputElement | null
  contactInput?.addEventListener('input', () => {
    // Keep only digits, max 10 characters.
    const digits = String(contactInput.value || '').replace(/\D/g, '').slice(0, 10)
    if (contactInput.value !== digits) contactInput.value = digits
  })

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    createError.classList.add('hidden')
    createSuccess.classList.add('hidden')

    if (!userId) {
      createError.textContent = 'Please login first.'
      createError.classList.remove('hidden')
      return
    }

    const fd = new FormData(createForm)
    const category = String(fd.get('category') || '').trim()
    const priority = String(fd.get('priority') || '').trim()
    const resourceLocation = String(fd.get('resourceLocation') || '').trim()
    const contactNumberRaw = String(fd.get('contactNumber') || '').trim()
    const description = String(fd.get('description') || '').trim()

    const contactNumber = normalizePhone(contactNumberRaw)
    if (!category || !priority || !resourceLocation || !contactNumberRaw || !description) {
      createError.textContent = 'Please fill all required fields.'
      createError.classList.remove('hidden')
      return
    }

    if (!isValidPhone(contactNumberRaw)) {
      createError.textContent = 'Please enter a valid contact number (10 digits).'
      createError.classList.remove('hidden')
      return
    }

    const body = new FormData()
    body.set('userId', String(userId))
    body.set('category', category)
    body.set('priority', priority)
    body.set('resourceLocation', resourceLocation)
    body.set('contactNumber', contactNumber)
    body.set('description', description)

    const photo = (document.getElementById('tk-photo') as HTMLInputElement | null)?.files?.[0] || null
    if (photo) body.set('photo', photo)

    createSubmit.disabled = true
    try {
      await postForm<MaintenanceTicketResponse>('/maintenance-tickets', body)
      createSuccess.textContent = 'Ticket submitted successfully.'
      createSuccess.classList.remove('hidden')
      createForm.reset()
      void load()
    } catch (e) {
      createError.textContent = e instanceof Error ? e.message : 'Failed to submit ticket'
      createError.classList.remove('hidden')
    } finally {
      createSubmit.disabled = false
    }
  })

  void load()
}

function normalizePhone(raw: string) {
  return String(raw || '').replace(/\D/g, '')
}

function isValidPhone(raw: string) {
  const digits = String(raw || '').replace(/\D/g, '')
  return digits.length === 10
}

function renderTicketCard(t: MaintenanceTicketResponse, admin: boolean, technicians: TechnicianUser[] = []) {
  const who = admin ? `<div class="text-xs text-slate-400">From: <span class="text-slate-200 font-semibold">${escapeHtml(t.username || t.userEmail || String(t.userId))}</span></div>` : ''
  const reply = t.adminReply ? `<div class="mt-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-slate-200"><div class="text-xs font-black text-slate-300">Admin reply</div><div class="mt-1">${escapeHtml(t.adminReply)}</div></div>` : ''
  const technicianLine = t.assignedTechnicianId
    ? `<div class="mt-2 text-xs text-slate-400">Assigned: <span class="text-slate-200 font-semibold">${escapeHtml(
        t.assignedTechnicianName || t.assignedTechnicianEmail || String(t.assignedTechnicianId)
      )}</span></div>`
    : `<div class="mt-2 text-xs text-slate-400">Assigned: <span class="text-slate-200 font-semibold">Unassigned</span></div>`

  const resolution = t.resolutionNotes
    ? `<div class="mt-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-slate-200"><div class="text-xs font-black text-slate-300">Resolution notes</div><div class="mt-1 whitespace-pre-wrap">${escapeHtml(
        t.resolutionNotes
      )}</div></div>`
    : ''
  const photo = t.hasPhoto
    ? `<a class="mt-3 inline-flex items-center gap-2 text-sm font-black text-indigo-300 hover:text-indigo-200" href="${getApiBase()}/maintenance-tickets/${t.id}/photo" target="_blank" rel="noreferrer">View photo →</a>`
    : ''

  const next = allowedNextStatuses(t.status)
  const statusButtons = next.length
    ? next
        .map(
          (s) =>
            `<button class="btn btn-outline" type="button" data-ticket-action="status" data-ticket-id="${t.id}" data-next-status="${s}">${escapeHtml(
              s
            )}</button>`
        )
        .join('')
    : `<div class="text-xs text-slate-400">No further status actions available.</div>`

  const adminActions = admin
    ? `
      <div class="mt-4 grid gap-2">
        <textarea class="input" rows="3" data-reply-for="${t.id}" placeholder="Write an admin reply (optional)"></textarea>
        <div class="grid gap-2">
          <div class="text-xs font-black text-slate-300">Assign technician</div>
          <div class="flex flex-wrap items-center gap-2">
            <select class="input" data-tech-for="${t.id}">
              <option value="">Select technician...</option>
              ${technicians
                .map((u) => {
                  const label = `${u.username || ''} (${u.email || ''})`.trim()
                  const selected = t.assignedTechnicianId && u.id === t.assignedTechnicianId ? 'selected' : ''
                  return `<option value="${u.id}" ${selected}>${escapeHtml(label)}</option>`
                })
                .join('')}
            </select>
            <button class="btn btn-outline" type="button" data-ticket-action="assign" data-ticket-id="${t.id}">Assign</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-outline" type="button" data-ticket-action="reply" data-ticket-id="${t.id}">Save reply</button>
          ${statusButtons}
        </div>
      </div>
    `
    : ''

  return `
    <div class="card p-6 ring-soft" data-ticket-card-id="${t.id}">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div class="text-sm font-black text-white">Ticket #${t.id}</div>
          <div class="mt-1 text-sm text-slate-300">${escapeHtml(prettyCategory(t.category))} • ${escapeHtml(t.priority)} • ${escapeHtml(t.resourceLocation)}</div>
          ${who}
          ${technicianLine}
        </div>
        <div class="chip">${escapeHtml(t.status)}</div>
      </div>

      <div class="mt-3 text-sm text-slate-200 whitespace-pre-wrap">${escapeHtml(t.description)}</div>
      <div class="mt-3 text-xs text-slate-400">Contact: <span class="text-slate-200 font-semibold">${escapeHtml(t.contactNumber)}</span></div>
      ${reply}
      ${resolution}
      ${photo}
      ${adminActions}
      ${renderCommentsShell(t.id)}
    </div>
  `
}

function wireTicketActions(
  root: HTMLElement,
  admin: boolean,
  adminUserId: number | null,
  onDone: () => Promise<void>,
  showError: (msg: string) => void
) {
  if (!admin) return
  if (!adminUserId) return

  if (root.dataset.ticketWired === '1') return
  root.dataset.ticketWired = '1'

  root.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('button[data-ticket-action]')
    if (!btn) return

    const ticketId = Number(btn.dataset.ticketId || '')
    if (!ticketId) return

    const replyEl = root.querySelector<HTMLTextAreaElement>(`textarea[data-reply-for="${ticketId}"]`)
    const reply = (replyEl?.value || '').trim()
    const replyOrNull = reply ? reply : null

    const action = btn.dataset.ticketAction
    if (action === 'reply') {
      try {
        await patchJson<MaintenanceTicketResponse>(`/maintenance-tickets/${ticketId}?adminUserId=${adminUserId}`, {
          status: null,
          adminReply: replyOrNull,
        })
        await onDone()
      } catch (err) {
        showError(err instanceof Error ? err.message : 'Failed to update reply')
      }
      return
    }

    if (action === 'status') {
      const next = String(btn.dataset.nextStatus || '').trim() as MaintenanceTicketStatus
      if (!next) return

      try {
        await patchJson<MaintenanceTicketResponse>(`/maintenance-tickets/${ticketId}?adminUserId=${adminUserId}`, {
          status: next,
          adminReply: replyOrNull,
        })
        await onDone()
      } catch (err) {
        showError(err instanceof Error ? err.message : 'Failed to update status')
      }
    }

    if (action === 'assign') {
      const select = root.querySelector<HTMLSelectElement>(`select[data-tech-for="${ticketId}"]`)
      const techId = Number(select?.value || '')
      if (!techId) {
        showError('Please select a technician.')
        return
      }

      try {
        await patchJson<MaintenanceTicketResponse>(
          `/maintenance-tickets/${ticketId}/assign?adminUserId=${adminUserId}&technicianUserId=${techId}`,
          {}
        )
        await onDone()
      } catch (err) {
        showError(err instanceof Error ? err.message : 'Failed to assign technician')
      }
    }
  })
}

function allowedNextStatuses(status: MaintenanceTicketStatus): MaintenanceTicketStatus[] {
  if (status === 'OPEN') return ['IN_PROGRESS', 'REJECTED']
  if (status === 'IN_PROGRESS') return ['RESOLVED', 'REJECTED']
  if (status === 'RESOLVED') return ['CLOSED']
  return []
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

function getApiBase() {
  const base = import.meta.env.VITE_API_BASE as string | undefined
  return (base && base.trim()) || 'http://localhost:8080'
}
