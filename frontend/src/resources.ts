import { deleteJson, getJson, loadAuth, patchJson, postJson, putJson } from './api'
import { isAdminUser } from './admin'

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
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-white flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-indigo-400"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              Resource Management
            </h2>
            <span class="text-xs bg-indigo-500 text-white px-2 py-1 rounded font-semibold tracking-wide">ADMIN</span>
          </div>
          <form id="resource-create-form" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
              <input id="res-capacity" name="capacity" class="input bg-slate-900" type="number" min="0" placeholder="Optional" />
            </div>

            <div class="grid gap-2">
              <label class="text-xs font-bold text-slate-300 uppercase tracking-widest" for="res-location">Location</label>
              <input id="res-location" name="location" class="input bg-slate-900" placeholder="e.g., Building B" required />
            </div>

            <div class="grid gap-2 lg:col-span-2">
              <label class="text-xs font-bold text-slate-300 uppercase tracking-widest">Availability Window</label>
              <div class="flex gap-2 text-sm items-center">
                <input name="availabilityStart" class="input bg-slate-900 flex-1" type="time" title="Start Time" />
                <span class="text-slate-500">to</span>
                <input name="availabilityEnd" class="input bg-slate-900 flex-1" type="time" title="End Time" />
              </div>
            </div>
            
             <div class="grid gap-2">
              <label class="text-xs font-bold text-slate-300 uppercase tracking-widest">Days Available</label>
              <input name="availabilityDays" class="input bg-slate-900" placeholder="e.g., MON-FRI" />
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

        <div id="resource-readonly-panel" class="hidden mb-10 card p-4 border border-indigo-500/30 bg-indigo-500/5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div class="p-2 bg-indigo-500/20 rounded-lg text-indigo-400 shrink-0">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
          </div>
          <div>
            <div class="text-sm font-bold text-indigo-100 mb-0.5">Read-Only Mode</div>
            <div class="text-xs text-indigo-200/80">You can browse the catalogue, but only administrators can add or modify resources.</div>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="mb-8 card p-4 ring-soft flex flex-col lg:flex-row gap-3 items-center justify-between bg-slate-800/80">
          <form id="resource-filter-form" class="flex flex-col sm:flex-row flex-wrap lg:flex-nowrap gap-3 w-full items-center">
            <div class="relative w-full lg:w-auto lg:flex-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input class="input pl-10 w-full bg-slate-900 border-none transition-all focus:ring-1 focus:ring-indigo-500" name="q" placeholder="Search by name or location..." />
            </div>
            
            <select class="input w-full sm:w-auto bg-slate-900 border-none text-sm transition-all focus:ring-1 focus:ring-indigo-500" name="type">
              <option value="">All Types</option>
              ${typeOptions()}
            </select>
            
            <input class="input w-full sm:w-auto bg-slate-900 border-none text-sm px-3 transition-all focus:ring-1 focus:ring-indigo-500" name="minCapacity" type="number" min="0" placeholder="Min Cap" />
            
            <select class="input w-full sm:w-auto bg-slate-900 border-none text-sm transition-all focus:ring-1 focus:ring-indigo-500" name="status">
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

  const createForm = document.getElementById('resource-create-form') as HTMLFormElement | null
  const createErrorEl = document.getElementById('resource-create-error')
  const createSuccessEl = document.getElementById('resource-create-success')
  const createSubmit = document.getElementById('resource-create-submit') as HTMLButtonElement | null
  const editCancel = document.getElementById('resource-edit-cancel') as HTMLButtonElement | null

  if (!listEl || !emptyEl || !errorEl || !filterForm || !createForm || !createErrorEl || !createSuccessEl || !createSubmit || !editCancel) return

  const auth = loadAuth()
  const isAdmin = isAdminUser(auth)
  const adminUserId = isAdmin && typeof auth?.userId === 'number' ? auth.userId : null
  const canManage = adminUserId !== null

  const adminPanel = document.getElementById('resource-admin-panel')
  const readonlyPanel = document.getElementById('resource-readonly-panel')

  if (!canManage) {
    adminPanel?.classList.add('hidden')
    readonlyPanel?.classList.remove('hidden')
  } else {
    readonlyPanel?.classList.add('hidden')
    adminPanel?.classList.remove('hidden')
  }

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
  }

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
    const minCapacity = String(fd.get('minCapacity') || '').trim()
    const location = String(fd.get('location') || '').trim()
    const status = String(fd.get('status') || '').trim()

    if (q) params.set('q', q)
    if (type) params.set('type', type)
    if (minCapacity) params.set('minCapacity', minCapacity)
    if (location) params.set('location', location) // Actually it uses 'q' for location natively but left 'location' logic as fallback
    if (status) params.set('status', status)

    const qs = params.toString()
    const path = qs ? `/resources?${qs}` : '/resources'

    try {
      const items = await getJson<ResourceResponse[]>(path)
      renderList(items)
      wireRowHandlers(listEl, items, setEditMode, load, canManage, adminUserId)
    } catch (e) {
      showListError(e instanceof Error ? e.message : 'Failed to load resources')
      renderList([])
    }
  }

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault()
    void load()
  })

  clearBtn?.addEventListener('click', () => {
    ;(filterForm.querySelector('input[name="q"]') as HTMLInputElement | null)?.setAttribute('value', '')
    filterForm.reset()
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

    const capacity = capacityRaw ? Number(capacityRaw) : null

    const payload: ResourceCreateRequest = {
      name,
      type,
      capacity: Number.isFinite(capacity as number) ? (capacity as number) : null,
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
  const windowText = r.availabilityStart && r.availabilityEnd ? `${r.availabilityStart} – ${r.availabilityEnd}` : '—'
  const days = r.availabilityDays ? r.availabilityDays : '—'
  
  return `
    <div class="card overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300 ring-soft border-t-0 bg-slate-800/80 group">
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
        </div>
      </div>

      ${canManage ? `
        <div class="px-3 py-2 bg-slate-900 border-t border-slate-700/50 flex items-center justify-between gap-3 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <select class="input !py-1 !px-2 !text-[11px] bg-slate-800 flex-1 border-none shadow-none text-slate-300" data-action="status" data-id="${r.id}">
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
  setEditMode: (resource: ResourceResponse | null) => void,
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
      setEditMode(resource)
      window.scrollTo({ top: 0, behavior: 'smooth' })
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
