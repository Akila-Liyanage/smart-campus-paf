import { deleteJson, getJson, patchJson, postJson, putJson } from './api'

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
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Resources</div>
          <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Facilities & Assets Catalogue</h1>
          <p class="mt-3 text-slate-300 leading-relaxed max-w-3xl">
            Maintain a catalogue of bookable resources (lecture halls, labs, meeting rooms, equipment). Search and filter by type, capacity, location, and status.
          </p>

          <div class="mt-10 grid gap-6 lg:grid-cols-5">
            <div class="lg:col-span-2">
              <div class="card p-6 ring-soft">
                <div class="text-sm font-black text-white">Add resource</div>
                <form id="resource-create-form" class="mt-4 grid gap-3">
                  <input type="hidden" name="id" />
                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="res-name">Name</label>
                    <input id="res-name" name="name" class="input" placeholder="e.g., Lecture Hall A" required />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="res-type">Type</label>
                    <select id="res-type" name="type" class="input" required>
                      ${typeOptions()}
                    </select>
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="res-capacity">Capacity</label>
                    <input id="res-capacity" name="capacity" class="input" type="number" min="0" placeholder="Optional for equipment" />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="res-location">Location</label>
                    <input id="res-location" name="location" class="input" placeholder="e.g., Building B - Floor 2" required />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200">Availability window</label>
                    <div class="grid grid-cols-2 gap-2">
                      <input name="availabilityStart" class="input" type="time" />
                      <input name="availabilityEnd" class="input" type="time" />
                    </div>
                    <input name="availabilityDays" class="input" placeholder="Days (e.g., MON-FRI)" />
                  </div>

                  <div class="grid gap-2">
                    <label class="text-sm font-bold text-slate-200" for="res-status">Status</label>
                    <select id="res-status" name="status" class="input">
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                    </select>
                  </div>

                  <div id="resource-create-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="resource-create-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <button id="resource-create-submit" class="btn btn-primary w-full" type="submit">Create</button>
                  <button id="resource-edit-cancel" class="btn btn-outline w-full hidden" type="button">Cancel edit</button>
                  <div class="text-xs text-slate-400">
                    API: <span class="font-semibold">http://localhost:8080</span> (override with <span class="font-semibold">VITE_API_BASE</span>)
                  </div>
                </form>
              </div>
            </div>

            <div class="lg:col-span-3">
              <div class="card p-6 ring-soft">
                <div class="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div class="text-sm font-black text-white">Catalogue</div>
                    <div class="mt-1 text-sm text-slate-300">Search and filtering</div>
                  </div>
                  <button id="resource-refresh" class="btn btn-outline">Refresh</button>
                </div>

                <form id="resource-filter-form" class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input class="input" name="q" placeholder="Search (name or location)" />
                  <select class="input" name="type">
                    <option value="">All types</option>
                    ${typeOptions()}
                  </select>
                  <input class="input" name="minCapacity" type="number" min="0" placeholder="Min capacity" />
                  <input class="input" name="location" placeholder="Location contains" />
                  <select class="input" name="status">
                    <option value="">All status</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                  </select>
                  <div class="sm:col-span-2 lg:col-span-3 flex gap-2">
                    <button class="btn btn-primary" type="submit">Apply filters</button>
                    <button id="resource-filter-clear" class="btn btn-outline" type="button">Clear</button>
                  </div>
                </form>

                <div id="resource-list" class="mt-6 grid gap-3"></div>
                <div id="resource-list-empty" class="hidden mt-6 text-sm text-slate-300">No resources found.</div>
                <div id="resource-list-error" class="hidden mt-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
              </div>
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

  const createForm = document.getElementById('resource-create-form') as HTMLFormElement | null
  const createErrorEl = document.getElementById('resource-create-error')
  const createSuccessEl = document.getElementById('resource-create-success')
  const createSubmit = document.getElementById('resource-create-submit') as HTMLButtonElement | null
  const editCancel = document.getElementById('resource-edit-cancel') as HTMLButtonElement | null

  if (!listEl || !emptyEl || !errorEl || !filterForm || !createForm || !createErrorEl || !createSuccessEl || !createSubmit || !editCancel) return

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
      createSubmit.textContent = 'Create'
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

    createSubmit.textContent = 'Save changes'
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
    listEl.innerHTML = items.map(renderRow).join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)
  }

  const load = async () => {
    clearListError()
    emptyEl.classList.add('hidden')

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
    if (location) params.set('location', location)
    if (status) params.set('status', status)

    const qs = params.toString()
    const path = qs ? `/resources?${qs}` : '/resources'

    try {
      const items = await getJson<ResourceResponse[]>(path)
      renderList(items)
      wireRowHandlers(listEl, items, setEditMode, load)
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

    createSubmit.disabled = true
    createSubmit.textContent = 'Creating…'

    try {
      if (idRaw) {
        await putJson<ResourceResponse>(`/resources/${encodeURIComponent(idRaw)}`, payload)
        createSuccessEl.textContent = 'Resource updated'
      } else {
        await postJson<ResourceResponse>('/resources', payload)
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
      createSubmit.textContent = idRaw ? 'Save changes' : 'Create'
    }
  })

  void load()
}

function typeOptions() {
  return [
    { v: 'LECTURE_HALL', t: 'LECTURE_HALL' },
    { v: 'LAB', t: 'LAB' },
    { v: 'MEETING_ROOM', t: 'MEETING_ROOM' },
    { v: 'EQUIPMENT', t: 'EQUIPMENT' },
  ]
    .map((o) => `<option value="${o.v}">${o.t}</option>`)
    .join('')
}

function statusBadge(status: ResourceStatus) {
  const cls = status === 'ACTIVE' ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/25' : 'bg-amber-500/15 text-amber-200 border-amber-500/25'
  return `<span class="inline-flex items-center rounded-full border px-3 py-1 text-xs font-black ${cls}">${status}</span>`
}

function renderRow(r: ResourceResponse) {
  const cap = r.capacity === null || r.capacity === undefined ? '—' : String(r.capacity)
  const windowText = r.availabilityStart && r.availabilityEnd ? `${r.availabilityStart}–${r.availabilityEnd}` : '—'
  const days = r.availabilityDays ? r.availabilityDays : '—'

  return `
    <div class="card p-5 ring-soft">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div class="min-w-[14rem]">
          <div class="text-sm font-black text-white">${escapeHtml(r.name)}</div>
          <div class="mt-1 text-xs text-slate-400">ID: ${r.id}</div>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          ${statusBadge(r.status)}
          <select class="input !py-2 !px-3 !text-xs" data-action="status" data-id="${r.id}">
            <option value="ACTIVE" ${r.status === 'ACTIVE' ? 'selected' : ''}>ACTIVE</option>
            <option value="OUT_OF_SERVICE" ${r.status === 'OUT_OF_SERVICE' ? 'selected' : ''}>OUT_OF_SERVICE</option>
          </select>
        </div>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
        ${meta('Type', r.type)}
        ${meta('Capacity', cap)}
        ${meta('Location', escapeHtml(r.location))}
        ${meta('Availability', escapeHtml(`${days} • ${windowText}`))}
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <button class="btn btn-outline" type="button" data-action="edit" data-id="${r.id}">Edit</button>
        <button class="btn btn-outline" type="button" data-action="delete" data-id="${r.id}">Delete</button>
      </div>
    </div>
  `
}

function meta(k: string, v: string) {
  return `
    <div class="rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
      <div class="text-xs font-black uppercase tracking-widest text-slate-500">${k}</div>
      <div class="mt-1 text-sm font-bold text-slate-200">${v}</div>
    </div>
  `
}

function wireRowHandlers(
  container: HTMLElement,
  items: ResourceResponse[],
  setEditMode: (resource: ResourceResponse | null) => void,
  reload: () => Promise<void>
) {
  container.querySelectorAll('select[data-action="status"]').forEach((el) => {
    el.addEventListener('change', async () => {
      const select = el as HTMLSelectElement
      const id = Number(select.getAttribute('data-id') || '0')
      const status = (select.value || '').trim() as ResourceStatus
      if (!id || !status) return

      select.disabled = true
      try {
        await patchJson<ResourceResponse>(`/resources/${id}/status`, { status })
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
        await deleteJson<void>(`/resources/${id}`)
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
