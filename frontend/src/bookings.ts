import { getJson, loadAuth, patchJson, postJson, type AuthResponse } from './api'

type BookingsPageOptions = {
  hideRequestForm?: boolean
}
// Checks if the logged-in user is an admin based on role, username, or email
function isAdminAccount(auth: AuthResponse | null) {
  const username = (auth?.username || '').trim().toLowerCase()
  const email = (auth?.email || '').trim().toLowerCase()
  return auth?.role === 'ADMIN' || username === 'admin' || email === 'admin@campus.com'
}

// Possible states a booking can be in throughout its lifecycle
type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'


// Shape of a resource object returned from the backend API
type ResourceResponse = {
  id: number
  name: string
  type: string
  capacity: number | null
  location: string
  status: 'ACTIVE' | 'OUT_OF_SERVICE'
}

type BookingResponse = {
  id: number
  resourceId: number
  resourceName: string
  resourceLocation: string
  userId: number
  username: string
  userEmail: string
  date: string
  startTime: string
  endTime: string
  purpose: string | null
  expectedAttendees: number | null
  status: BookingStatus
  decisionReason: string | null
}

export function createBookingsPage(options: BookingsPageOptions = {}) {
  const hideRequestForm = Boolean(options.hideRequestForm)

  const listPanel = `
    <div class="card p-6 ring-soft">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div id="bookings-title" class="text-sm font-black text-white">My bookings</div>
          <div class="mt-1 text-sm text-slate-300">Pending requests and booking history</div>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          ${hideRequestForm ? '' : `<button id="booking-open-create" class="btn btn-primary" type="button">Request booking</button>`}
          <button id="bookings-refresh" class="btn btn-outline" type="button">Refresh</button>
        </div>
      </div>

      <form id="bookings-filter-form" class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input class="input" name="date" type="date" />
        <select class="input" name="status">
          <option value="">All status</option>
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <input class="input" name="resourceId" type="number" min="1" placeholder="Resource ID (admin)" />
        <button class="btn btn-primary" type="submit">Apply</button>
      </form>

      <div id="bookings-list" class="mt-6 grid gap-3"></div>
      <div id="bookings-empty" class="hidden mt-6 text-sm text-slate-300">No bookings found.</div>
      <div id="bookings-error" class="hidden mt-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
    </div>

  `

  // Reduced modal size and spacing for a more compact booking form popup
  const createModal =
    hideRequestForm
      ? ''
      : `
        <div id="booking-create-modal" class="hidden fixed inset-0 z-50">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" data-modal-close="true" aria-hidden="true"></div>
          <div class="relative min-h-screen w-full overflow-y-auto p-4 sm:p-5 flex items-start sm:items-center justify-center">
            <div class="mx-auto w-full max-w-2xl">
              <div class="glass shadow-soft rounded-3xl p-6 sm:p-7">
                <div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-3 border-b border-slate-700/50 pb-5 mb-5">
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Request booking</div>
                    <h2 class="text-2xl font-black tracking-tight text-white mt-1">Request a booking</h2>
                    <div class="mt-1 text-sm text-slate-300">Choose a resource, date, and time range.</div>
                  </div>
                  <button id="booking-create-close" type="button" class="btn btn-outline shrink-0">Close</button>
                </div>

                <form id="booking-create-form" class="grid gap-4">
                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="bk-resource">Resource</label>
                    <select id="bk-resource" name="resourceId" class="input" required>
                      <option value="">Loading…</option>
                    </select>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="bk-date">Date</label>
                    <input id="bk-date" name="date" class="input" type="date" required />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200">Time range</label>
                    <div class="grid grid-cols-2 gap-2">
                      <input name="startTime" class="input" type="time" required />
                      <input name="endTime" class="input" type="time" required />
                    </div>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="bk-purpose">Purpose</label>
                    <textarea id="bk-purpose" name="purpose" class="input" rows="3" placeholder="e.g., Final year project meeting"></textarea>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="bk-attendees">Expected attendees</label>
                    <input id="bk-attendees" name="expectedAttendees" class="input" type="number" min="0" placeholder="Optional" />
                  </div>

                  <div id="booking-create-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="booking-create-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <button id="booking-create-submit" class="btn btn-primary w-full" type="submit">Submit request</button>
                </form>
              </div>

              <div class="mt-3 text-center text-xs text-slate-400">Click outside or press Esc to close</div>
            </div>
          </div>
        </div>
      `

  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Bookings</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Booking management</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-3xl">
            Request bookings for facilities and equipment. Bookings follow workflow: PENDING → APPROVED/REJECTED. Approved bookings can be CANCELLED.
          </p>

          <div id="bookings-auth-warning" class="hidden mt-8 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900"></div>

          <div class="mt-10">
            ${listPanel}
          </div>

          ${createModal}
        </div>
      </section>
    </main>
  `
}

export function initBookingsPage(options: BookingsPageOptions = {}) {
  const auth = loadAuth()
  const userId = typeof auth?.userId === 'number' ? auth.userId : null
  const admin = isAdminAccount(auth)
  const hideRequestForm = Boolean(options.hideRequestForm)

  const warning = document.getElementById('bookings-auth-warning')

  const createForm = document.getElementById('booking-create-form') as HTMLFormElement | null
  const createError = document.getElementById('booking-create-error')
  const createSuccess = document.getElementById('booking-create-success')
  const createSubmit = document.getElementById('booking-create-submit') as HTMLButtonElement | null
  const resourceSelect = document.getElementById('bk-resource') as HTMLSelectElement | null
  const openCreateBtn = document.getElementById('booking-open-create') as HTMLButtonElement | null
  const createModal = document.getElementById('booking-create-modal') as HTMLElement | null
  const createCloseBtn = document.getElementById('booking-create-close') as HTMLButtonElement | null

  const listEl = document.getElementById('bookings-list')
  const emptyEl = document.getElementById('bookings-empty')
  const errorEl = document.getElementById('bookings-error')
  const refreshBtn = document.getElementById('bookings-refresh') as HTMLButtonElement | null
  const filterForm = document.getElementById('bookings-filter-form') as HTMLFormElement | null
  const title = document.getElementById('bookings-title')

  if (!warning) return
  if (!listEl || !emptyEl || !errorEl || !filterForm || !title) return
  if (createModal && createModal.parentElement !== document.body) {
    document.body.appendChild(createModal)
  }

  const hasCreateForm = Boolean(
    createForm &&
      createError &&
      createSuccess &&
      createSubmit &&
      resourceSelect &&
      openCreateBtn &&
      createModal &&
      createCloseBtn
  )
  if (!hideRequestForm && !hasCreateForm) return

  title.textContent = admin ? 'All bookings (admin)' : 'My bookings'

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

  const loadResources = async () => {
    if (!hasCreateForm) return

    const rs = resourceSelect as HTMLSelectElement
    const submit = createSubmit as HTMLButtonElement
    const errEl = createError as HTMLElement

    try {
      const resources = await getJson<ResourceResponse[]>('/resources?status=ACTIVE')
      rs.innerHTML = `
        <option value="">Select a resource…</option>
        ${resources
          .map((r) => {
            const label = `${r.name} • ${r.location}`
            return `<option value="${r.id}">${escapeHtml(label)}</option>`
          })
          .join('')}
      `
      rs.disabled = !userId
      if (userId) submit.disabled = false
    } catch (e) {
      rs.innerHTML = `<option value="">Failed to load resources</option>`
      rs.disabled = true
      submit.disabled = true
      errEl.textContent =
        'Cannot load resources from the backend. Please ensure the backend is running and try again.'
      errEl.classList.remove('hidden')
    }
  }

  const renderList = (items: BookingResponse[]) => {
    listEl.innerHTML = items.map((b) => renderBookingRow(b, admin)).join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)
    wireBookingActions(listEl, admin, userId, load, showError)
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

    const date = String(fd.get('date') || '').trim()
    const status = String(fd.get('status') || '').trim()
    const resourceId = String(fd.get('resourceId') || '').trim()

    if (date) params.set('date', date)
    if (status) params.set('status', status)
    if (admin && resourceId) params.set('resourceId', resourceId)

    try {
      const items = await getJson<BookingResponse[]>(`/bookings?${params.toString()}`)
      renderList(items)
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to load bookings')
      renderList([])
    }
  }

  if (!userId) {
    showWarning(hideRequestForm ? 'Please login to view bookings.' : 'Please login to request and view bookings.')
    if (hasCreateForm) {
      ;(createSubmit as HTMLButtonElement).disabled = true
      ;(resourceSelect as HTMLSelectElement).disabled = true
    }
  } else {
    clearWarning()
  }

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault()
    void load()
  })

  refreshBtn?.addEventListener('click', () => void load())

  if (hasCreateForm && !hideRequestForm) {
    const form = createForm as HTMLFormElement
    const errEl = createError as HTMLElement
    const okEl = createSuccess as HTMLElement
    const submit = createSubmit as HTMLButtonElement
    const openBtn = openCreateBtn as HTMLButtonElement
    const modal = createModal as HTMLElement
    const closeBtn = createCloseBtn as HTMLButtonElement

    let resourcesLoaded = false

    const clearCreateMessages = () => {
      errEl.classList.add('hidden')
      okEl.classList.add('hidden')
      errEl.textContent = ''
      okEl.textContent = ''
    }

    const closeCreate = () => {
      modal.classList.add('hidden')
      document.body.classList.remove('overflow-hidden')
      openBtn.focus()
    }

    const openCreate = () => {
      clearCreateMessages()
      modal.classList.remove('hidden')
      document.body.classList.add('overflow-hidden')

      if (!resourcesLoaded) {
        resourcesLoaded = true
        void loadResources()
      }
    }

    openBtn.addEventListener('click', openCreate)
    closeBtn.addEventListener('click', closeCreate)

    modal.addEventListener('click', (e) => {
      const target = e.target as Element | null
      if (target?.closest('[data-modal-close="true"]')) closeCreate()
    })

    modal.addEventListener('keydown', (e) => {
      const ev = e as KeyboardEvent
      if (ev.key === 'Escape' && !modal.classList.contains('hidden')) closeCreate()
    })

    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      clearCreateMessages()

      if (!userId) {
        errEl.textContent = 'Please login first.'
        errEl.classList.remove('hidden')
        return
      }

      const fd = new FormData(form)
      const resourceIdRaw = String(fd.get('resourceId') || '').trim()
      const resourceId = Number(resourceIdRaw)
      const date = String(fd.get('date') || '').trim()
      const startTime = String(fd.get('startTime') || '').trim()
      const endTime = String(fd.get('endTime') || '').trim()
      const purpose = String(fd.get('purpose') || '').trim()
      const expectedRaw = String(fd.get('expectedAttendees') || '').trim()
      const expectedAttendees = expectedRaw ? Number(expectedRaw) : null

      const validationError = validateCreate({ resourceId, date, startTime, endTime })
      if (validationError) {
        errEl.textContent = validationError
        errEl.classList.remove('hidden')
        return
      }

      submit.disabled = true
      submit.textContent = 'Submitting…'

      try {
        await postJson<BookingResponse>('/bookings', {
          resourceId,
          userId,
          date,
          startTime,
          endTime,
          purpose: purpose || null,
          expectedAttendees: Number.isFinite(expectedAttendees as number) ? expectedAttendees : null,
        })
        okEl.textContent = 'Booking request submitted (PENDING)'
        okEl.classList.remove('hidden')
        form.reset()
        await load()
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to submit booking'
        errEl.textContent = humanizeNetworkError(msg)
        errEl.classList.remove('hidden')
      } finally {
        submit.disabled = false
        submit.textContent = 'Submit request'
      }
    })
  }

  void load()
}

function renderBookingRow(b: BookingResponse, admin: boolean) {
  const badge = statusBadge(b.status)
  const who = admin ? `<div class="text-xs text-slate-400">User: ${escapeHtml(b.username || b.userEmail)} (ID: ${b.userId})</div>` : ''
  const reason = b.status === 'REJECTED' && b.decisionReason ? `<div class="mt-3 text-sm text-amber-200">Reason: ${escapeHtml(b.decisionReason)}</div>` : ''

  const actions = admin
    ? adminActions(b)
    : userActions(b)

  return `
    <div class="card p-5 ring-soft">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div class="text-sm font-black text-white">${escapeHtml(b.resourceName)} <span class="text-slate-400 font-bold">•</span> <span class="text-slate-300">${escapeHtml(
            b.resourceLocation
          )}</span></div>
          <div class="mt-1 text-xs text-slate-400">Booking ID: ${b.id} • Resource ID: ${b.resourceId}</div>
          ${who}
        </div>
        <div class="flex items-center gap-2 flex-wrap">${badge}</div>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        ${meta('Date', b.date)}
        ${meta('Time', `${b.startTime}–${b.endTime}`)}
        ${meta('Attendees', b.expectedAttendees == null ? '—' : String(b.expectedAttendees))}
        ${meta('Purpose', b.purpose ? escapeHtml(b.purpose) : '—')}
      </div>

      ${reason}
      <div class="mt-4 flex flex-wrap gap-2">${actions}</div>
    </div>
  `
}

function adminActions(b: BookingResponse) {
  if (b.status === 'PENDING') {
    return `
      <button class="btn btn-success" type="button" data-action="approve" data-id="${b.id}">Approve</button>
      <button class="btn btn-danger" type="button" data-action="reject" data-id="${b.id}">Reject</button>
    `
  }

  if (b.status === 'APPROVED') {
    return `<button class="btn btn-warning" type="button" data-action="cancel" data-id="${b.id}">Cancel</button>`
  }

  return ''
}

function userActions(b: BookingResponse) {
  if (b.status === 'APPROVED') {
    return `<button class="btn btn-outline" type="button" data-action="cancel" data-id="${b.id}">Cancel</button>`
  }
  return ''
}

function wireBookingActions(
  container: HTMLElement,
  admin: boolean,
  userId: number | null,
  reload: () => Promise<void>,
  showError: (msg: string) => void
) {
  const adminId = userId

  container.querySelectorAll('button[data-action="approve"]').forEach((el) => {
    el.addEventListener('click', async () => {
      if (!admin || !adminId) return
      const id = Number((el as HTMLButtonElement).getAttribute('data-id') || '0')
      if (!id) return
      ;(el as HTMLButtonElement).disabled = true
      try {
        await patchJson<BookingResponse>(`/bookings/${id}/approve?adminUserId=${adminId}`, {})
      } catch {
        showError('Approve failed. It may conflict with another approved booking, or you may not have admin access.')
      } finally {
        await reload()
      }
    })
  })

  container.querySelectorAll('button[data-action="reject"]').forEach((el) => {
    el.addEventListener('click', async () => {
      if (!admin || !adminId) return
      const id = Number((el as HTMLButtonElement).getAttribute('data-id') || '0')
      if (!id) return
      const reason = prompt('Reason for rejection?')
      if (!reason) return
      ;(el as HTMLButtonElement).disabled = true
      try {
        await patchJson<BookingResponse>(`/bookings/${id}/reject?adminUserId=${adminId}`, { reason })
      } catch {
        showError('Reject failed. A reason is required and you must have admin access.')
      } finally {
        await reload()
      }
    })
  })

  container.querySelectorAll('button[data-action="cancel"]').forEach((el) => {
    el.addEventListener('click', async () => {
      if (!userId) return
      const id = Number((el as HTMLButtonElement).getAttribute('data-id') || '0')
      if (!id) return
      if (!confirm('Cancel this booking?')) return
      ;(el as HTMLButtonElement).disabled = true
      try {
        await patchJson<BookingResponse>(`/bookings/${id}/cancel?userId=${userId}`, {})
      } catch {
        showError('Cancel failed. Only APPROVED bookings can be cancelled, and you must own the booking (or be admin).')
      } finally {
        await reload()
      }
    })
  })
}

function statusBadge(status: BookingStatus) {
  const cls =
    status === 'APPROVED'
      ? 'booking-status-approved'
      : status === 'PENDING'
        ? 'booking-status-pending'
        : status === 'REJECTED'
          ? 'booking-status-rejected'
          : 'booking-status-cancelled'

  return `<span class="booking-status-pill ${cls}">${escapeHtml(status)}</span>`
}

function meta(k: string, v: string) {
  return `
    <div class="rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
      <div class="text-xs font-black uppercase tracking-widest text-slate-500">${k}</div>
      <div class="mt-1 text-sm font-bold text-slate-200">${v}</div>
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

// This runs before submitting a booking. It checks , resourceId,date,startTime and endTime,timeToMinutes().


function validateCreate(input: { resourceId: number; date: string; startTime: string; endTime: string }): string | null {
  if (!Number.isFinite(input.resourceId) || input.resourceId <= 0) return 'Please select a valid resource.'
  if (!input.date) return 'Please select a date.'
  if (!input.startTime || !input.endTime) return 'Please select a start and end time.'

  const startMin = timeToMinutes(input.startTime)
  const endMin = timeToMinutes(input.endTime)
  if (startMin == null || endMin == null) return 'Invalid time format. Please use HH:mm.'
  if (endMin <= startMin) return 'End time must be after start time.'
  return null
}
// Passes both times to timeToMinutes() — if either is invalid format → "Invalid time format. Please use HH:mm.".
// Time format validator
function timeToMinutes(raw: string): number | null {
  const s = raw.trim()
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(s)
  if (!m) return null
  const hh = Number(m[1])
  const mm = Number(m[2])
  return hh * 60 + mm
}

// Network error handling
function humanizeNetworkError(msg: string) {
  const lowered = msg.toLowerCase()
  if (lowered.includes('failed to fetch') || lowered.includes('networkerror') || lowered.includes('network error')) {
    return 'Cannot connect to the backend API. Please start the backend (Spring Boot) and confirm it is running on http://localhost:8080.'
  }
  return msg
}
