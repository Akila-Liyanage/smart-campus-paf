import { deleteJson, getJson, loadAuth, patchJson, postJson, putJson, type AuthResponse } from './api'

function isAdminAccount(auth: AuthResponse | null) {
  const username = (auth?.username || '').trim().toLowerCase()
  const email = (auth?.email || '').trim().toLowerCase()
  return auth?.role === 'ADMIN' || username === 'admin' || email === 'admin@campus.com'
}

type ResourceType = 'LECTURE_HALL' | 'LAB' | 'MEETING_ROOM' | 'EQUIPMENT'
type ResourceStatus = 'ACTIVE' | 'OUT_OF_SERVICE'

type ResourceResponse = {
  id: number
  name: string
  type: ResourceType
  capacity: number | null
  location: string
  availabilityStart: string | null
  availabilityEnd: string | null
  availabilityDays: string | null
  status: ResourceStatus
}

type ResourceCreateRequest = {
  name: string
  type: ResourceType
  capacity?: number | null
  location: string
  availabilityStart?: string | null
  availabilityEnd?: string | null
  availabilityDays?: string | null
  status?: ResourceStatus
}

export function createResourcesPage() {
  return `
    <main class="pt-24 pb-16">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        
        <div class="mb-10 text-center sm:text-left flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div>
            <div class="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-black uppercase tracking-widest text-indigo-400 mb-4">Campus Resources</div>
            <h1 class="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">Facilities & Assets</h1>
            <p class="text-slate-400">Discover and manage university locations and equipment.</p>
          </div>
          <div>
            <button id="resource-refresh" class="btn btn-outline mr-2 hidden sm:inline-block">Refresh</button>
          </div>
        </div>

        <div id="resource-admin-panel" class="mb-10 card p-6 ring-soft bg-indigo-900/10 border border-indigo-500/20">
          <div class="flex items-center justify-between gap-4 flex-wrap">
            <div class="flex items-center gap-3 min-w-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-indigo-400 shrink-0"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h2 class="text-xl font-bold text-white">Resource Management</h2>
                </div>
                <div class="mt-1 text-sm text-slate-300">Add a new resource, or use “Edit” on a card to update.</div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <button id="resource-admin-open" class="btn btn-primary" type="button">Add resource</button>
              <button id="resource-admin-editlink" class="btn btn-outline" type="button">Edit resources</button>
            </div>
          </div>
        </div>

        <!-- Admin Resource Modal (Add/Edit) -->
        <div id="resource-admin-modal" class="hidden fixed inset-0 z-50">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" data-modal-close="true" aria-hidden="true"></div>
          <div class="relative h-full w-full overflow-y-auto p-4 sm:p-6 flex items-start sm:items-center justify-center">
            <div class="w-[min(96vw,960px)]">
              <div class="card ring-soft border border-slate-700/50 bg-slate-800/80 overflow-hidden">
                <div class="flex items-start justify-between gap-4 p-5 border-b border-slate-700/50 bg-slate-900">
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Resource</div>
                    <h2 id="resource-admin-modal-title" class="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">Add resource</h2>
                    <div class="mt-1 text-sm text-slate-300">Fill the form and save.</div>
                  </div>
                  <button id="resource-admin-close" type="button" class="btn btn-outline shrink-0">Close</button>
                </div>

                <form id="resource-create-form" class="p-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <input type="hidden" name="id" />
                  <div class="grid gap-2">
                    <label class="text-xs font-bold text-slate-300 uppercase tracking-widest" for="res-name">Name</label>
                    <input id="res-name" name="name" class="input bg-slate-900" placeholder="e.g., Lecture Hall A" required />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-xs font-bold text-slate-300 uppercase tracking-widest" for="res-type">Type</label>
                    <select id="res-type" name="type" class="input bg-slate-900" required>
                      ${typeOptions()}
                    </select>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-xs font-bold text-slate-300 uppercase tracking-widest" for="res-capacity">Capacity</label>
                    <input id="res-capacity" name="capacity" class="input bg-slate-900" type="number" min="1" step="1" placeholder="e.g., 50" required />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-xs font-bold text-slate-300 uppercase tracking-widest" for="res-location">Location</label>
                    <input id="res-location" name="location" class="input bg-slate-900" placeholder="e.g., Building B" required />
                  </div>

                  <div class="grid gap-2 lg:col-span-2">
                    <label class="text-xs font-bold text-slate-300 uppercase tracking-widest">Availability Window</label>
                    <div class="flex gap-2 text-sm items-center">
                      <input name="availabilityStart" class="input bg-slate-900 flex-1" type="time" title="Start Time" required />
                      <span class="text-slate-500">to</span>
                      <input name="availabilityEnd" class="input bg-slate-900 flex-1" type="time" title="End Time" required />
                    </div>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-xs font-bold text-slate-300 uppercase tracking-widest">Days Available</label>
                    <input name="availabilityDays" class="input bg-slate-900" placeholder="e.g., MON-FRI" required />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-xs font-bold text-slate-300 uppercase tracking-widest" for="res-status">Status</label>
                    <select id="res-status" name="status" class="input bg-slate-900">
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                    </select>
                  </div>

                  <div class="lg:col-span-4 flex flex-col sm:flex-row items-center justify-between border-t border-slate-700/50 mt-2 pt-5 gap-4">
                    <div class="flex gap-2 text-sm text-center sm:text-left w-full sm:w-auto">
                      <div id="resource-create-error" class="hidden text-red-400 bg-red-500/10 px-3 py-1.5 rounded w-full"></div>
                      <div id="resource-create-success" class="hidden text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded w-full"></div>
                    </div>
                    <div class="flex gap-3 w-full sm:w-auto sm:justify-end">
                      <button id="resource-edit-cancel" class="btn btn-outline hidden flex-1 sm:flex-none" type="button">Cancel Edit</button>
                      <button id="resource-create-submit" class="btn btn-primary flex-1 sm:flex-none" type="submit">Save</button>
                    </div>
                  </div>
                </form>
              </div>

              <div class="mt-3 text-center text-xs text-slate-400">Click outside or press Esc to close</div>
            </div>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="mb-8 card p-4 ring-soft flex flex-col lg:flex-row gap-3 items-center justify-between bg-slate-800/80">
          <form id="resource-filter-form" class="flex flex-col sm:flex-row flex-wrap lg:flex-nowrap gap-3 w-full items-center">
            <div class="relative w-full lg:w-auto lg:flex-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input class="input pl-10 w-full bg-slate-900 transition-all focus:ring-1 focus:ring-indigo-500" name="q" placeholder="Search by name or location..." />
            </div>
            
            <select class="input w-full sm:w-auto bg-slate-900 text-sm transition-all focus:ring-1 focus:ring-indigo-500" name="type">
              <option value="">All Types</option>
              ${typeOptions()}
            </select>
            
            <input class="input w-full sm:w-auto bg-slate-900 text-sm px-3 transition-all focus:ring-1 focus:ring-indigo-500" name="minCapacity" type="number" min="0" placeholder="Min Cap" />
            
            <select class="input w-full sm:w-auto bg-slate-900 text-sm transition-all focus:ring-1 focus:ring-indigo-500" name="status">
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
            </select>

            <button class="btn w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white border-none shadow-none text-sm shrink-0" type="submit">Filter</button>
            <button id="resource-filter-clear" class="btn w-full sm:w-auto bg-slate-700 hover:bg-slate-600 text-white border-none shadow-none text-sm shrink-0" type="button">Reset</button>
          </form>
        </div>

        <div id="resource-list" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"></div>
        
        <div id="resource-list-empty" class="hidden mt-12 py-16 text-center card border border-dashed border-slate-700/50 bg-slate-800/20">
          <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-slate-600 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
          <div class="text-slate-400 font-medium font-sans">No resources found matching your search.</div>
        </div>
        
        <div id="resource-list-error" class="hidden mt-6 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400 text-center font-medium"></div>

        <!-- Resource Details Modal -->
        <div id="resource-detail-modal" class="hidden fixed inset-0 z-50">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" data-modal-close="true" aria-hidden="true"></div>
          <div class="relative h-full w-full overflow-y-auto p-4 sm:p-6 flex items-start sm:items-center justify-center">
            <div class="w-[min(96vw,960px)]">
              <div class="card ring-soft border border-slate-700/50 bg-slate-800/80 overflow-hidden">
                <div class="flex items-start justify-between gap-4 p-5 border-b border-slate-700/50 bg-slate-900">
                  <div class="min-w-0">
                    <div id="resource-detail-kicker" class="text-[11px] font-bold uppercase tracking-wider text-slate-400"></div>
                    <h2 id="resource-detail-title" class="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1 truncate"></h2>
                  </div>
                  <button id="resource-detail-close" type="button" class="btn btn-outline shrink-0">Close</button>
                </div>

                <div id="resource-detail-content" class="p-5"></div>
              </div>

              <div class="mt-3 text-center text-xs text-slate-400">Click outside or press Esc to close</div>
            </div>
          </div>
        </div>

        <!-- Booking Modal -->
        <div id="resource-book-modal" class="hidden fixed inset-0 z-50">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" data-modal-close="true" aria-hidden="true"></div>
          <div class="relative h-full w-full overflow-y-auto p-4 sm:p-6 flex items-start sm:items-center justify-center">
            <div class="w-[min(96vw,960px)]">
              <div class="card ring-soft border border-slate-700/50 bg-slate-800/80 overflow-hidden">
                <div class="flex items-start justify-between gap-4 p-5 border-b border-slate-700/50 bg-slate-900">
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Request booking</div>
                    <h2 id="resource-book-title" class="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1 truncate"></h2>
                    <div id="resource-book-meta" class="mt-1 text-sm text-slate-300 truncate"></div>
                  </div>
                  <button id="resource-book-close" type="button" class="btn btn-outline shrink-0">Close</button>
                </div>

                <form id="resource-book-form" class="p-5 grid gap-4">
                  <input id="resource-book-resourceId" type="hidden" name="resourceId" />

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="resource-book-date">Date</label>
                    <input id="resource-book-date" name="date" class="input" type="date" required />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200">Time range</label>
                    <div class="grid grid-cols-2 gap-2">
                      <input name="startTime" class="input" type="time" required />
                      <input name="endTime" class="input" type="time" required />
                    </div>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="resource-book-purpose">Purpose</label>
                    <textarea id="resource-book-purpose" name="purpose" class="input" rows="3" placeholder="e.g., Lecture / Meeting / Lab session"></textarea>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="resource-book-attendees">Expected attendees</label>
                    <input id="resource-book-attendees" name="expectedAttendees" class="input" type="number" min="0" placeholder="Optional" />
                  </div>

                  <div id="resource-book-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="resource-book-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <div class="flex flex-wrap gap-2 items-center justify-between">
                    <a href="#bookings" class="btn btn-outline">Go to Bookings</a>
                    <button id="resource-book-submit" class="btn btn-primary" type="submit">Submit request</button>
                  </div>
                </form>
              </div>

              <div class="mt-3 text-center text-xs text-slate-400">Click outside or press Esc to close</div>
            </div>
          </div>
        </div>

      </section>
    </main>
  `
}

export function initResourcesPage() {
  const listEl = document.getElementById('resource-list')
  const emptyEl = document.getElementById('resource-list-empty')
  const errorEl = document.getElementById('resource-list-error')
  const refreshBtn = document.getElementById('resource-refresh') as HTMLButtonElement | null
  const filterForm = document.getElementById('resource-filter-form') as HTMLFormElement | null
  const clearBtn = document.getElementById('resource-filter-clear') as HTMLButtonElement | null

  // When Resources is rendered inside the Admin panel, it's nested under elements using
  // backdrop-filter ("glass"), which can break viewport-fixed modals. Portal modals to #app.
  const appRoot = document.getElementById('app')
  const portalModal = (el: HTMLElement | null) => {
    if (!el || !appRoot) return el
    if (el.parentElement !== appRoot) appRoot.appendChild(el)
    return el
  }

  const detailModal = portalModal(document.getElementById('resource-detail-modal'))
  const detailKicker = document.getElementById('resource-detail-kicker')
  const detailTitle = document.getElementById('resource-detail-title')
  const detailContent = document.getElementById('resource-detail-content')
  const detailCloseBtn = document.getElementById('resource-detail-close') as HTMLButtonElement | null

  const bookModal = portalModal(document.getElementById('resource-book-modal'))
  const bookTitle = document.getElementById('resource-book-title')
  const bookMeta = document.getElementById('resource-book-meta')
  const bookForm = document.getElementById('resource-book-form') as HTMLFormElement | null
  const bookCloseBtn = document.getElementById('resource-book-close') as HTMLButtonElement | null
  const bookResourceId = document.getElementById('resource-book-resourceId') as HTMLInputElement | null
  const bookErrorEl = document.getElementById('resource-book-error')
  const bookSuccessEl = document.getElementById('resource-book-success')
  const bookSubmitBtn = document.getElementById('resource-book-submit') as HTMLButtonElement | null

  const createForm = document.getElementById('resource-create-form') as HTMLFormElement | null
  const createErrorEl = document.getElementById('resource-create-error')
  const createSuccessEl = document.getElementById('resource-create-success')
  const createSubmit = document.getElementById('resource-create-submit') as HTMLButtonElement | null
  const editCancel = document.getElementById('resource-edit-cancel') as HTMLButtonElement | null

  const adminOpenBtn = document.getElementById('resource-admin-open') as HTMLButtonElement | null
  const adminEditLinkBtn = document.getElementById('resource-admin-editlink') as HTMLButtonElement | null
  const adminModal = portalModal(document.getElementById('resource-admin-modal'))
  const adminCloseBtn = document.getElementById('resource-admin-close') as HTMLButtonElement | null
  const adminModalTitle = document.getElementById('resource-admin-modal-title')

  if (!listEl || !emptyEl || !errorEl || !filterForm) return
  if (!detailModal || !detailKicker || !detailTitle || !detailContent || !detailCloseBtn) return
  if (!bookModal || !bookTitle || !bookMeta || !bookForm || !bookCloseBtn || !bookResourceId || !bookErrorEl || !bookSuccessEl || !bookSubmitBtn) return
  if (!createForm || !createErrorEl || !createSuccessEl || !createSubmit || !editCancel) return
  if (!adminOpenBtn || !adminModal || !adminCloseBtn || !adminModalTitle) return

  const auth = loadAuth()
  const isAdmin = isAdminAccount(auth)
  const adminUserId = isAdmin && typeof auth?.userId === 'number' ? auth.userId : null
  const canManage = adminUserId !== null

  const adminPanel = document.getElementById('resource-admin-panel')
  const readonlyPanel = document.getElementById('resource-readonly-panel')

  // Hide the read-only banner message (requested).
  // Non-admin users can still browse, but won't see the banner.
  readonlyPanel?.classList.add('hidden')

  if (!canManage) {
    adminPanel?.classList.add('hidden')
  } else {
    adminPanel?.classList.remove('hidden')
  }

  let currentItems: ResourceResponse[] = []
  let lastFocusedCard: HTMLElement | null = null

  const closeDetails = () => {
    detailModal.classList.add('hidden')
    detailKicker.textContent = ''
    detailTitle.textContent = ''
    detailContent.innerHTML = ''
    document.body.classList.remove('overflow-hidden')
    lastFocusedCard?.focus()
    lastFocusedCard = null
  }

  const openDetails = (r: ResourceResponse) => {
    lastFocusedCard = document.activeElement instanceof HTMLElement ? document.activeElement : null

    const cap = r.capacity === null || r.capacity === undefined ? '—' : `${r.capacity} pax`
    const days = r.availabilityDays ? r.availabilityDays : '—'
    const windowText = r.availabilityStart && r.availabilityEnd ? `${r.availabilityStart} to ${r.availabilityEnd}` : '—'

    detailKicker.innerHTML = `
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1.5">${getTypeIcon(r.type)}<span>${escapeHtml(r.type.replaceAll('_', ' '))}</span></span>
        ${statusBadge(r.status)}
        <span class="text-[10px] text-slate-500 font-mono">ID: ${r.id}</span>
      </div>
    `

    detailTitle.textContent = r.name

    detailContent.innerHTML = `
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-xl border border-slate-700/50 bg-slate-900 p-4">
          <div class="text-[10px] uppercase font-bold tracking-wider text-slate-500">Location</div>
          <div class="mt-1 text-slate-200 font-semibold break-words">${escapeHtml(r.location)}</div>
        </div>
        <div class="rounded-xl border border-slate-700/50 bg-slate-900 p-4">
          <div class="text-[10px] uppercase font-bold tracking-wider text-slate-500">Capacity</div>
          <div class="mt-1 text-slate-200 font-semibold">${escapeHtml(cap)}</div>
        </div>
        <div class="rounded-xl border border-slate-700/50 bg-slate-900 p-4 sm:col-span-2">
          <div class="text-[10px] uppercase font-bold tracking-wider text-slate-500">Availability</div>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <span class="text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded text-xs border border-indigo-500/20 font-bold">${escapeHtml(days)}</span>
            <span class="text-slate-300 text-sm font-semibold">${escapeHtml(windowText)}</span>
          </div>
        </div>
      </div>
    `

    detailModal.classList.remove('hidden')
    document.body.classList.add('overflow-hidden')
    detailCloseBtn.focus()
  }

  const userId = typeof auth?.userId === 'number' ? auth.userId : null

  const clearBookMessages = () => {
    bookErrorEl.classList.add('hidden')
    bookSuccessEl.classList.add('hidden')
    bookErrorEl.textContent = ''
    bookSuccessEl.textContent = ''
  }

  const closeBooking = () => {
    bookModal.classList.add('hidden')
    bookTitle.textContent = ''
    bookMeta.textContent = ''
    bookForm.reset()
    clearBookMessages()
    document.body.classList.remove('overflow-hidden')
    lastFocusedCard?.focus()
    lastFocusedCard = null
  }

  const openBooking = (r: ResourceResponse) => {
    lastFocusedCard = document.activeElement instanceof HTMLElement ? document.activeElement : null

    clearBookMessages()
    bookForm.reset()

    bookResourceId.value = String(r.id)
    bookTitle.textContent = r.name
    bookMeta.textContent = `${r.location} • ${r.type.replaceAll('_', ' ')}`

    const today = new Date().toISOString().slice(0, 10)
    const dateInput = bookForm.querySelector<HTMLInputElement>('#resource-book-date')
    if (dateInput) {
      dateInput.min = today
      if (!dateInput.value) dateInput.value = today
    }

    const startInput = bookForm.querySelector<HTMLInputElement>('input[name="startTime"]')
    const endInput = bookForm.querySelector<HTMLInputElement>('input[name="endTime"]')
    if (startInput && !startInput.value && r.availabilityStart) startInput.value = r.availabilityStart
    if (endInput && !endInput.value && r.availabilityEnd) endInput.value = r.availabilityEnd

    if (!userId) {
      bookErrorEl.textContent = 'Please login to request a booking.'
      bookErrorEl.classList.remove('hidden')
      bookSubmitBtn.disabled = true
    } else {
      bookSubmitBtn.disabled = false
    }

    bookModal.classList.remove('hidden')
    document.body.classList.add('overflow-hidden')
    bookCloseBtn.focus()
  }

  const validateBooking = (input: { date: string; startTime: string; endTime: string }) => {
    if (!input.date) return 'Please select a date.'
    if (!input.startTime || !input.endTime) return 'Please select a start and end time.'

    const startMin = timeToMinutes(input.startTime)
    const endMin = timeToMinutes(input.endTime)
    if (startMin == null || endMin == null) return 'Invalid time format. Please use HH:mm.'
    if (endMin <= startMin) return 'End time must be after start time.'
    return null
  }

  const timeToMinutes = (raw: string): number | null => {
    const s = raw.trim()
    const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(s)
    if (!m) return null
    const hh = Number(m[1])
    const mm = Number(m[2])
    return hh * 60 + mm
  }

  const isInteractiveTarget = (el: Element | null) => {
    return !!el?.closest('button, a, input, select, textarea, [data-action], [data-resource-actions="true"]')
  }

  listEl.addEventListener('click', (e) => {
    const target = e.target as Element | null
    if (isInteractiveTarget(target)) return

    const card = target?.closest<HTMLElement>('[data-resource-card="true"]')
    if (!card) return

    const id = Number(card.getAttribute('data-id') || '0')
    const resource = currentItems.find((x) => x.id === id)
    if (!resource) return

    openDetails(resource)
  })

  listEl.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent
    const target = ev.target as Element | null
    if (isInteractiveTarget(target)) return

    if (ev.key !== 'Enter' && ev.key !== ' ') return

    const card = target?.closest<HTMLElement>('[data-resource-card="true"]')
    if (!card) return

    ev.preventDefault()
    const id = Number(card.getAttribute('data-id') || '0')
    const resource = currentItems.find((x) => x.id === id)
    if (!resource) return

    openDetails(resource)
  })

  detailCloseBtn.addEventListener('click', closeDetails)

  detailModal.addEventListener('click', (e) => {
    const target = e.target as Element | null
    if (target?.closest('[data-modal-close="true"]')) closeDetails()
  })

  detailModal.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent
    if (ev.key === 'Escape' && !detailModal.classList.contains('hidden')) closeDetails()
  })

  listEl.addEventListener('click', (e) => {
    const target = e.target as Element | null
    const btn = target?.closest<HTMLButtonElement>('button[data-action="book"]')
    if (!btn) return

    e.preventDefault()
    e.stopPropagation()

    const id = Number(btn.getAttribute('data-id') || '0')
    const resource = currentItems.find((x) => x.id === id)
    if (!resource) return
    if (resource.status !== 'ACTIVE') return

    openBooking(resource)
  })

  bookCloseBtn.addEventListener('click', closeBooking)

  bookModal.addEventListener('click', (e) => {
    const target = e.target as Element | null
    if (target?.closest('[data-modal-close="true"]')) closeBooking()
  })

  bookModal.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent
    if (ev.key === 'Escape' && !bookModal.classList.contains('hidden')) closeBooking()
  })

  bookForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    clearBookMessages()

    if (!userId) {
      bookErrorEl.textContent = 'Please login to request a booking.'
      bookErrorEl.classList.remove('hidden')
      return
    }

    const fd = new FormData(bookForm)
    const resourceIdRaw = String(fd.get('resourceId') || '').trim()
    const resourceId = Number(resourceIdRaw)
    const date = String(fd.get('date') || '').trim()
    const startTime = String(fd.get('startTime') || '').trim()
    const endTime = String(fd.get('endTime') || '').trim()
    const purpose = String(fd.get('purpose') || '').trim()
    const expectedRaw = String(fd.get('expectedAttendees') || '').trim()
    const expectedAttendees = expectedRaw ? Number(expectedRaw) : null

    if (!Number.isFinite(resourceId) || resourceId <= 0) {
      bookErrorEl.textContent = 'Invalid resource. Please try again.'
      bookErrorEl.classList.remove('hidden')
      return
    }

    const validationError = validateBooking({ date, startTime, endTime })
    if (validationError) {
      bookErrorEl.textContent = validationError
      bookErrorEl.classList.remove('hidden')
      return
    }

    bookSubmitBtn.disabled = true
    const prevText = bookSubmitBtn.textContent
    bookSubmitBtn.textContent = 'Submitting…'

    try {
      await postJson('/bookings', {
        resourceId,
        userId,
        date,
        startTime,
        endTime,
        purpose: purpose || null,
        expectedAttendees: Number.isFinite(expectedAttendees as number) ? expectedAttendees : null,
      })

      bookSuccessEl.textContent = 'Booking request submitted (PENDING)'
      bookSuccessEl.classList.remove('hidden')
    } catch (err) {
      bookErrorEl.textContent = err instanceof Error ? err.message : 'Failed to submit booking'
      bookErrorEl.classList.remove('hidden')
    } finally {
      bookSubmitBtn.disabled = false
      bookSubmitBtn.textContent = prevText || 'Submit request'
    }
  })

  const setEditMode = (resource: ResourceResponse | null) => {
    const idInput = createForm.querySelector('input[name="id"]') as HTMLInputElement | null
    const nameInput = createForm.querySelector('input[name="name"]') as HTMLInputElement | null
    const typeInput = createForm.querySelector('select[name="type"]') as HTMLSelectElement | null
    const capInput = createForm.querySelector('input[name="capacity"]') as HTMLInputElement | null
    const locInput = createForm.querySelector('input[name="location"]') as HTMLInputElement | null
    const startInput = createForm.querySelector('input[name="availabilityStart"]') as HTMLInputElement | null
    const endInput = createForm.querySelector('input[name="availabilityEnd"]') as HTMLInputElement | null
    const daysInput = createForm.querySelector('input[name="availabilityDays"]') as HTMLInputElement | null
    const statusInput = createForm.querySelector('select[name="status"]') as HTMLSelectElement | null

    if (!idInput || !nameInput || !typeInput || !capInput || !locInput || !startInput || !endInput || !daysInput || !statusInput) return

    if (!resource) {
      createForm.reset()
      idInput.value = ''
      createSubmit.textContent = 'Save'
      editCancel.classList.add('hidden')
      adminModalTitle.textContent = 'Add resource'
      return
    }

    idInput.value = String(resource.id)
    nameInput.value = resource.name
    typeInput.value = resource.type
    capInput.value = resource.capacity === null || resource.capacity === undefined ? '' : String(resource.capacity)
    locInput.value = resource.location
    startInput.value = resource.availabilityStart || ''
    endInput.value = resource.availabilityEnd || ''
    daysInput.value = resource.availabilityDays || ''
    statusInput.value = resource.status

    createSubmit.textContent = 'Update Resource'
    editCancel.classList.remove('hidden')
    adminModalTitle.textContent = `Edit resource #${resource.id}`
  }

  let lastFocusedAdmin: HTMLElement | null = null

  const clearAdminMessages = () => {
    createErrorEl.classList.add('hidden')
    createSuccessEl.classList.add('hidden')
    createErrorEl.textContent = ''
    createSuccessEl.textContent = ''
  }

  const closeAdminModal = () => {
    adminModal.classList.add('hidden')
    document.body.classList.remove('overflow-hidden')
    clearAdminMessages()
    setEditMode(null)
    lastFocusedAdmin?.focus()
    lastFocusedAdmin = null
  }

  const openAdminModal = () => {
    lastFocusedAdmin = document.activeElement instanceof HTMLElement ? document.activeElement : null
    adminModal.classList.remove('hidden')
    document.body.classList.add('overflow-hidden')
    adminCloseBtn.focus()
  }

  adminOpenBtn.addEventListener('click', () => {
    if (!canManage) return
    clearAdminMessages()
    setEditMode(null)
    openAdminModal()
  })

  adminEditLinkBtn?.addEventListener('click', () => {
    document.getElementById('resource-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })

  adminCloseBtn.addEventListener('click', closeAdminModal)

  adminModal.addEventListener('click', (e) => {
    const target = e.target as Element | null
    if (target?.closest('[data-modal-close="true"]')) closeAdminModal()
  })

  adminModal.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent
    if (ev.key === 'Escape' && !adminModal.classList.contains('hidden')) closeAdminModal()
  })

  const showListError = (msg: string) => {
    errorEl.textContent = msg
    errorEl.classList.remove('hidden')
  }

  const clearListError = () => {
    errorEl.classList.add('hidden')
    errorEl.textContent = ''
  }

  const renderList = (items: ResourceResponse[]) => {
    listEl.innerHTML = items.map((r) => renderRow(r, canManage)).join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)
  }

  const load = async () => {
    clearListError()
    emptyEl.classList.add('hidden')
    listEl.innerHTML = ''

    const fd = new FormData(filterForm)
    const params = new URLSearchParams()

    const q = String(fd.get('q') || '').trim()
    const type = String(fd.get('type') || '').trim()
    const minCapacityRaw = String(fd.get('minCapacity') || '').trim()
    const status = String(fd.get('status') || '').trim()

    const isFirstLetterQuery = q.length === 1
    const firstLetter = isFirstLetterQuery ? q.toLowerCase() : ''

    // Backend search is substring-based (%q%).
    // For a single character, do a first-letter (prefix) filter client-side.
    if (q && !isFirstLetterQuery) params.set('q', q)
    if (type) params.set('type', type)
    if (minCapacityRaw) {
      const n = Number(minCapacityRaw)
      if (Number.isFinite(n)) params.set('minCapacity', String(Math.max(0, Math.floor(n))))
    }
    if (status) params.set('status', status)

    const qs = params.toString()
    const path = qs ? `/resources?${qs}` : '/resources'

    try {
      const items = await getJson<ResourceResponse[]>(path)

      const filtered = isFirstLetterQuery
        ? (items || []).filter((r) => {
            const name = (r.name || '').trim().toLowerCase()
            const loc = (r.location || '').trim().toLowerCase()
            return name.startsWith(firstLetter) || loc.startsWith(firstLetter)
          })
        : items

      currentItems = filtered
      renderList(filtered)
      wireRowHandlers(
        listEl,
        filtered,
        (resource) => {
          clearAdminMessages()
          setEditMode(resource)
          openAdminModal()
        },
        load,
        canManage,
        adminUserId
      )
    } catch (e) {
      currentItems = []
      showListError(e instanceof Error ? e.message : 'Failed to load resources')
      renderList([])
    }
  }

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault()
    void load()
  })

  // Live filtering: no need to click the Filter button.
  const qInput = filterForm.querySelector('input[name="q"]') as HTMLInputElement | null
  const minCapInput = filterForm.querySelector('input[name="minCapacity"]') as HTMLInputElement | null
  const typeSelect = filterForm.querySelector('select[name="type"]') as HTMLSelectElement | null
  const statusSelect = filterForm.querySelector('select[name="status"]') as HTMLSelectElement | null

  let filterDebounce: number | null = null
  const scheduleLoad = () => {
    if (filterDebounce !== null) window.clearTimeout(filterDebounce)
    filterDebounce = window.setTimeout(() => void load(), 250)
  }

  qInput?.addEventListener('input', scheduleLoad)
  minCapInput?.addEventListener('input', scheduleLoad)
  typeSelect?.addEventListener('change', () => void load())
  statusSelect?.addEventListener('change', () => void load())

  clearBtn?.addEventListener('click', () => {
    filterForm.reset()
    if (qInput) qInput.value = ''
    if (minCapInput) minCapInput.value = ''
    void load()
  })

  refreshBtn?.addEventListener('click', () => void load())

  editCancel.addEventListener('click', () => {
    createErrorEl.classList.add('hidden')
    createSuccessEl.classList.add('hidden')
    setEditMode(null)
  })

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    createErrorEl.classList.add('hidden')
    createSuccessEl.classList.add('hidden')

    const fd = new FormData(createForm)
    const idRaw = String(fd.get('id') || '').trim()
    const name = String(fd.get('name') || '').trim()
    const type = String(fd.get('type') || '').trim() as ResourceType
    const capacityRaw = String(fd.get('capacity') || '').trim()
    const location = String(fd.get('location') || '').trim()
    const availabilityStart = String(fd.get('availabilityStart') || '').trim()
    const availabilityEnd = String(fd.get('availabilityEnd') || '').trim()
    const availabilityDays = String(fd.get('availabilityDays') || '').trim()
    const status = String(fd.get('status') || '').trim() as ResourceStatus

    const startInput = createForm.querySelector('input[name="availabilityStart"]') as HTMLInputElement | null
    const endInput = createForm.querySelector('input[name="availabilityEnd"]') as HTMLInputElement | null
    if (!availabilityStart) {
      createErrorEl.textContent = 'Availability start time is required'
      createErrorEl.classList.remove('hidden')
      startInput?.focus()
      return
    }
    if (!availabilityEnd) {
      createErrorEl.textContent = 'Availability end time is required'
      createErrorEl.classList.remove('hidden')
      endInput?.focus()
      return
    }

    const daysInput = createForm.querySelector('input[name="availabilityDays"]') as HTMLInputElement | null
    if (!availabilityDays) {
      createErrorEl.textContent = 'Days available is required'
      createErrorEl.classList.remove('hidden')
      daysInput?.focus()
      return
    }

    const capInput = createForm.querySelector('input[name="capacity"]') as HTMLInputElement | null
    if (!capacityRaw) {
      createErrorEl.textContent = 'Capacity is required'
      createErrorEl.classList.remove('hidden')
      capInput?.focus()
      return
    }

    const capacityNum = Number(capacityRaw)
    const capacity = Number.isFinite(capacityNum) ? Math.floor(capacityNum) : NaN
    if (!Number.isFinite(capacity) || capacity <= 0) {
      createErrorEl.textContent = 'Capacity must be greater than 0'
      createErrorEl.classList.remove('hidden')
      capInput?.focus()
      return
    }

    const payload: ResourceCreateRequest = {
      name,
      type,
      capacity,
      location,
      availabilityStart: availabilityStart || null,
      availabilityEnd: availabilityEnd || null,
      availabilityDays: availabilityDays || null,
      status,
    }

    if (!canManage || adminUserId === null) return

    createSubmit.disabled = true
    createSubmit.textContent = 'Saving…'

    const adminQs = `?adminUserId=${encodeURIComponent(String(adminUserId))}`

    try {
      if (idRaw) {
        await putJson<ResourceResponse>(`/resources/${encodeURIComponent(idRaw)}${adminQs}`, payload)
        createSuccessEl.textContent = 'Resource updated'
      } else {
        await postJson<ResourceResponse>(`/resources${adminQs}`, payload)
        createSuccessEl.textContent = 'Resource created'
      }
      createSuccessEl.classList.remove('hidden')
      setEditMode(null)
      await load()
      closeAdminModal()
    } catch (err) {
      createErrorEl.textContent = err instanceof Error ? err.message : 'Failed to create resource'
      createErrorEl.classList.remove('hidden')
    } finally {
      createSubmit.disabled = false
      createSubmit.textContent = idRaw ? 'Update Resource' : 'Save'
    }
  })

  void load()
}

function typeOptions() {
  return [
    { v: 'LECTURE_HALL', t: 'Lecture Hall' },
    { v: 'LAB', t: 'Laboratory' },
    { v: 'MEETING_ROOM', t: 'Meeting Room' },
    { v: 'EQUIPMENT', t: 'Equipment' },
  ]
    .map((o) => `<option value="${o.v}">${o.t}</option>`)
    .join('')
}

function getTypeColor(type: ResourceType) {
  switch (type) {
    case 'LECTURE_HALL': return 'bg-blue-500'
    case 'LAB': return 'bg-emerald-500'
    case 'MEETING_ROOM': return 'bg-purple-500'
    case 'EQUIPMENT': return 'bg-amber-500'
    default: return 'bg-slate-500'
  }
}

function getTypeIcon(type: string) {
  switch (type) {
    case 'LECTURE_HALL': return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg>`
    case 'LAB': return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31"></path><path d="M14 9.3V1.99"></path><path d="M8.5 2h7"></path><path d="M14 9.3a6.5 6.5 0 1 1-4 0"></path><line x1="5.52" y1="16" x2="18.48" y2="16"></line></svg>`
    case 'MEETING_ROOM': return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`
    case 'EQUIPMENT': return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="16 3 21 8 8 21 3 21 3 16 16 3"></polygon></svg>`
    default: return ''
  }
}

function statusBadge(status: ResourceStatus) {
  const cls = status === 'ACTIVE' 
    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
    : 'bg-red-500/10 text-red-400 border-red-500/20'
  const dot = status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-red-400'
  return `<span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${cls}"><span class="w-1.5 h-1.5 rounded-full ${dot}"></span>${status === 'ACTIVE' ? 'Active' : 'Offline'}</span>`
}

function renderRow(r: ResourceResponse, canManage: boolean) {
  const cap = r.capacity === null || r.capacity === undefined ? '—' : `${r.capacity} pax`
  const windowText = r.availabilityStart && r.availabilityEnd ? `${r.availabilityStart} to ${r.availabilityEnd}` : '—'
  const days = r.availabilityDays ? r.availabilityDays : '—'
  
  return `
    <div class="card overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300 ring-soft border-t-0 bg-slate-800/80 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/40" role="button" tabindex="0" data-resource-card="true" data-id="${r.id}">
      <div class="h-1 w-full ${getTypeColor(r.type)}"></div>
      
      <div class="p-5 flex-1 flex flex-col relative">
        <div class="flex justify-between items-start mb-4 gap-2">
          <div>
             <div class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                ${getTypeIcon(r.type)}
                ${r.type.replace('_', ' ')}
             </div>
             <h3 class="text-lg font-black text-white leading-tight line-clamp-2" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</h3>
             <div class="mt-1 text-[10px] text-slate-500 font-mono">ID: ${r.id}</div>
          </div>
          <div class="shrink-0">${statusBadge(r.status)}</div>
        </div>
        
        <div class="mt-auto grid gap-y-3 gap-x-2 grid-cols-2 text-sm border-t border-slate-700/50 pt-4">
           <div>
             <div class="text-[10px] uppercase font-bold tracking-wider text-slate-500">Capacity</div>
             <div class="font-semibold text-slate-200 mt-0.5">${escapeHtml(cap)}</div>
           </div>
           <div>
             <div class="text-[10px] uppercase font-bold tracking-wider text-slate-500">Location</div>
             <div class="font-semibold text-slate-200 mt-0.5 truncate" title="${escapeHtml(r.location)}">${escapeHtml(r.location)}</div>
           </div>
           <div class="col-span-2">
             <div class="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Availability</div>
             <div class="font-semibold text-slate-200 flex flex-wrap gap-1.5 items-center">
               <span class="text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded text-xs border border-indigo-500/20">${escapeHtml(days)}</span>
               <span class="text-slate-400 text-xs">${escapeHtml(windowText)}</span>
             </div>
           </div>
           <div class="col-span-2 pt-1">
             <button class="btn btn-primary w-full" type="button" data-action="book" data-id="${r.id}" ${r.status !== 'ACTIVE' ? 'disabled' : ''}>Book now</button>
           </div>
        </div>
      </div>

      ${canManage ? `
        <div class="px-3 py-2 bg-slate-900 border-t border-slate-700/50 flex items-center justify-between gap-3 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity" data-resource-actions="true">
          <select class="input py-1! px-2! text-[11px]! bg-slate-800 flex-1 border-none shadow-none text-slate-300" data-action="status" data-id="${r.id}">
             <option value="ACTIVE" ${r.status === 'ACTIVE' ? 'selected' : ''}>Set Active</option>
             <option value="OUT_OF_SERVICE" ${r.status === 'OUT_OF_SERVICE' ? 'selected' : ''}>Set Offline</option>
          </select>
          <div class="flex gap-1">
            <button class="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors" type="button" data-action="edit" data-id="${r.id}" title="Edit">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors" type="button" data-action="delete" data-id="${r.id}" title="Delete">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </div>
        </div>
      ` : ''}
    </div>
  `
}

function wireRowHandlers(
  container: HTMLElement,
  items: ResourceResponse[],
  onEdit: (resource: ResourceResponse | null) => void,
  reload: () => Promise<void>,
  canManage: boolean,
  adminUserId: number | null
) {
  if (!canManage || adminUserId === null) return

  const adminQs = `?adminUserId=${encodeURIComponent(String(adminUserId))}`

  container.querySelectorAll('select[data-action="status"]').forEach((el) => {
    el.addEventListener('change', async () => {
      const select = el as HTMLSelectElement
      const id = Number(select.getAttribute('data-id') || '0')
      const status = (select.value || '').trim() as ResourceStatus
      if (!id || !status) return

      select.disabled = true
      try {
        await patchJson<ResourceResponse>(`/resources/${id}/status${adminQs}`, { status })
      } catch {
        // ignore; reload will reflect backend state
      } finally {
        select.disabled = false
        await reload()
      }
    })
  })

  container.querySelectorAll('button[data-action="edit"]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = Number((el as HTMLButtonElement).getAttribute('data-id') || '0')
      const resource = items.find((x) => x.id === id) || null
      onEdit(resource)
    })
  })

  container.querySelectorAll('button[data-action="delete"]').forEach((el) => {
    el.addEventListener('click', async () => {
      const id = Number((el as HTMLButtonElement).getAttribute('data-id') || '0')
      if (!id) return
      if (!confirm('Delete this resource?')) return

      try {
        await deleteJson<void>(`/resources/${id}${adminQs}`)
      } catch {
        // ignore
      } finally {
        await reload()
      }
    })
  })
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
