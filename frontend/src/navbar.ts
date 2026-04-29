// Notification module - developed by Gayanuka
// v1.5 - Added real-time notification polling
// v1.6 - Fixed unread count badge display bug
// TODO: Add push notification support - Gayanuka
// v1.7 - Notification dropdown UI improved
import { clearAuth, getJson, loadAuth, patchJson } from './api'
import { applyTheme, getTheme, toggleTheme } from './theme'

const logoUrl = new URL('./assets/Nextlevel.website logo design.png', import.meta.url).href

function getActiveHash() {
  const raw = (window.location.hash || '').replace('#', '').trim()
  const pathOnly = raw.split('?')[0] || ''
  return pathOnly.trim().toLowerCase() || 'home'
}

function isActive(current: string, route: string) {
  if (route === 'dashboard') return current === 'dashboard' || current === 'home'
  return current === route
}

function navLink(current: string, route: string, label: string) {
  const active = isActive(current, route)
  return `<a class="navlink ${active ? 'navlink-active' : ''}" href="#${route}">${label}</a>`
}

type NotificationResponse = {
  id: number
  userId: number
  type: string
  message: string
  read: boolean
  entityType: string | null
  entityId: number | null
  createdAt: string | null
}

type UnreadCountResponse = {
  unread: number
}

export function createNavbar() {
  const auth = loadAuth()
  const isAuthed = Boolean(auth && auth.success)
  const displayName = (auth?.username || auth?.email || 'Student').trim()
  const theme = getTheme()
  const toggleIcon = theme === 'dark' ? 'fa-sun' : 'fa-moon'
  const toggleLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  const current = getActiveHash()

  const notificationsModal =
    !isAuthed
      ? ''
      : `
        <div id="notifications-modal" class="hidden fixed inset-0 z-50">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" data-modal-close="true" aria-hidden="true"></div>
          <div class="relative h-full w-full overflow-y-auto p-4 sm:p-6 flex items-start justify-end">
            <div class="w-[min(96vw,420px)] mt-20">
              <div class="card ring-soft border border-slate-700/50 bg-slate-800/80 overflow-hidden">
                <div class="flex items-start justify-between gap-4 p-4 border-b border-slate-700/50 bg-slate-900">
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Notifications</div>
                    <div class="mt-1 text-sm text-slate-300">Booking and ticket updates</div>
                  </div>
                  <button id="notifications-close" type="button" class="btn btn-outline shrink-0">Close</button>
                </div>

                <div class="p-4">
                  <div class="flex items-center justify-between gap-3">
                    <div class="text-xs text-slate-400">Latest 50</div>
                    <button id="notifications-mark-all" type="button" class="btn btn-outline px-3 py-2 text-xs">Mark all read</button>
                  </div>

                  <div id="notifications-error" class="hidden mt-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="notifications-empty" class="hidden mt-3 text-sm text-slate-300">No notifications.</div>
                  <div id="notifications-list" class="mt-3 grid gap-2"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `

  return `
    <header class="fixed top-0 inset-x-0 z-50">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mt-3 glass shadow-soft rounded-2xl">
          <div class="flex items-center justify-between px-4 py-3 sm:px-6">
            <a href="#home" class="flex items-center gap-3">
              <span class="inline-flex h-10 items-center justify-center rounded-xl px-2 max-w-[10rem]" style="background: color-mix(in srgb, var(--accent) 12%, transparent); border: 1px solid var(--border);">
                <img src="${logoUrl}" alt="CampusHub" class="h-8 w-auto object-contain" />
              </span>
              <div class="leading-tight">
                <div class="text-sm font-black" style="color: var(--text);">CampusHub</div>
                <div class="text-xs" style="color: var(--muted);">Your campus dashboard</div>
              </div>
            </a>

            <nav class="hidden md:flex items-center gap-2">
              ${navLink(current, 'dashboard', 'Dashboard')}
              ${auth?.role === 'TECHNICIAN' ? navLink(current, 'technician', 'Technician') : navLink(current, 'resources', 'Resources')}
              ${auth?.role === 'TECHNICIAN' ? '' : navLink(current, 'bookings', 'Bookings')}
              ${auth?.role === 'TECHNICIAN' ? '' : navLink(current, 'tickets', 'Tickets')}
            </nav>

            <div class="flex items-center gap-2 sm:gap-3">
              <button id="theme-toggle" class="btn btn-outline px-3 py-2" type="button" aria-label="${toggleLabel}" title="${toggleLabel}">
                <i class="fa-solid ${toggleIcon}"></i>
              </button>

              ${
                isAuthed
                  ? `
                    <button id="nav-notifications" class="btn btn-outline px-3 py-2 relative" type="button" aria-label="Notifications" title="Notifications">
                      <i class="fa-solid fa-bell"></i>
                      <span id="nav-notifications-badge" class="hidden absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] leading-[18px] font-black text-center">0</span>
                    </button>
                  `
                  : ''
              }

              ${
                isAuthed
                  ? `
                    <a href="#profile" class="hidden sm:inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold" style="background: color-mix(in srgb, var(--text) 6%, transparent); border: 1px solid var(--border); color: var(--text);">
                      <span class="inline-flex h-6 w-6 items-center justify-center rounded-lg" style="background: var(--accent); color: var(--accent-contrast); font-weight: 900;">${escapeHtml(
                        displayName.charAt(0).toUpperCase()
                      )}</span>
                      <span class="max-w-[12rem] truncate">${escapeHtml(displayName)}</span>
                    </a>
                    <a id="nav-logout" href="#home" class="btn btn-outline px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">Logout</a>
                  `
                  : `
                    <a href="#login" class="btn btn-outline px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">Login</a>
                    <a href="#register" class="btn btn-primary px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">Register</a>
                  `
              }

              <button
                id="nav-toggle"
                class="md:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-200 hover:bg-white/10 transition-colors ring-soft"
                aria-controls="nav-menu"
                aria-expanded="false"
                type="button"
              >
                <span class="sr-only">Open menu</span>
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          <div id="nav-menu" class="md:hidden hidden px-4 py-3 sm:px-6" style="border-top: 1px solid var(--border);">
            <div class="grid gap-2 text-sm font-semibold" style="color: var(--muted);">
              ${navLink(current, 'dashboard', 'Dashboard')}
              ${auth?.role === 'TECHNICIAN' ? navLink(current, 'technician', 'Technician') : navLink(current, 'resources', 'Resources')}
              ${auth?.role === 'TECHNICIAN' ? '' : navLink(current, 'bookings', 'Bookings')}
              ${auth?.role === 'TECHNICIAN' ? '' : navLink(current, 'tickets', 'Tickets')}
              ${
                isAuthed
                  ? `
                    <div class="pt-2 grid gap-2">
                      <a href="#profile" class="rounded-xl px-3 py-2 text-sm font-bold" style="background: color-mix(in srgb, var(--text) 6%, transparent); border: 1px solid var(--border); color: var(--text);">
                        Signed in as <span class="font-black" style="color: var(--text);">${escapeHtml(displayName)}</span>
                      </a>
                      <a id="nav-logout-mobile" class="btn btn-outline" href="#home">Logout</a>
                    </div>
                  `
                  : `
                    <div class="grid grid-cols-2 gap-2 pt-2">
                      <a class="btn btn-outline" href="#login">Login</a>
                      <a class="btn btn-primary" href="#register">Register</a>
                    </div>
                  `
              }
            </div>
          </div>
        </div>
      </div>
    </header>
    ${notificationsModal}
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

export function initNavbar() {
  // ensure theme is applied (useful on first load)
  applyTheme(getTheme())

  const toggle = document.getElementById('nav-toggle')
  const menu = document.getElementById('nav-menu')
  const themeToggle = document.getElementById('theme-toggle')

  const wireLogout = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    el.addEventListener('click', (e) => {
      e.preventDefault()
      clearAuth()
      window.dispatchEvent(new Event('auth:changed'))
      window.location.hash = '#home'
    })
  }

  wireLogout('nav-logout')
  wireLogout('nav-logout-mobile')

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = toggleTheme()
      const icon = themeToggle.querySelector('i')
      if (icon) {
        icon.classList.remove('fa-sun', 'fa-moon')
        icon.classList.add(next === 'dark' ? 'fa-sun' : 'fa-moon')
      }
      themeToggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
      themeToggle.setAttribute('title', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
    })
  }

  const auth = loadAuth()
  const userId = typeof auth?.userId === 'number' ? auth.userId : null

  const notifBtn = document.getElementById('nav-notifications') as HTMLButtonElement | null
  const notifBadge = document.getElementById('nav-notifications-badge') as HTMLElement | null
  const notifModal = document.getElementById('notifications-modal') as HTMLElement | null
  const notifCloseBtn = document.getElementById('notifications-close') as HTMLButtonElement | null
  const notifMarkAllBtn = document.getElementById('notifications-mark-all') as HTMLButtonElement | null
  const notifList = document.getElementById('notifications-list') as HTMLElement | null
  const notifEmpty = document.getElementById('notifications-empty') as HTMLElement | null
  const notifError = document.getElementById('notifications-error') as HTMLElement | null

  const setNotifBadge = (count: number) => {
    if (!notifBadge) return
    const safe = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
    notifBadge.textContent = safe > 99 ? '99+' : String(safe)
    notifBadge.classList.toggle('hidden', safe <= 0)
  }

  const humanizeNotifType = (type: string) => {
    const t = (type || '').trim().toUpperCase()
    if (t === 'BOOKING_APPROVED') return 'Booking approved'
    if (t === 'BOOKING_REJECTED') return 'Booking rejected'
    if (t === 'TICKET_STATUS_CHANGED') return 'Ticket updated'
    if (t === 'TICKET_COMMENT') return 'New ticket comment'
    return t || 'Notification'
  }

  const renderNotifItem = (n: NotificationResponse) => {
    const title = humanizeNotifType(n.type)
    const when = n.createdAt ? new Date(n.createdAt).toLocaleString() : ''
    const isRead = Boolean(n.read)

    return `
      <button
        type="button"
        class="w-full text-left rounded-xl border border-white/10 px-3 py-3 transition-colors hover:bg-white/10 ${
          isRead ? '' : 'bg-white/5'
        }"
        data-notif-id="${n.id}"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="text-sm font-black text-slate-200">${escapeHtml(title)}</div>
          <div class="text-[10px] text-slate-500 whitespace-nowrap">${escapeHtml(when)}</div>
        </div>
        <div class="mt-1 text-sm ${isRead ? 'text-slate-400' : 'text-slate-300'}">${escapeHtml(n.message || '')}</div>
      </button>
    `
  }

  const loadNotifBadge = async () => {
    if (!userId) return
    try {
      const res = await getJson<UnreadCountResponse>(`/notifications/unread-count?userId=${userId}`)
      setNotifBadge(res?.unread ?? 0)
    } catch {
      setNotifBadge(0)
    }
  }

  const loadNotifications = async () => {
    if (!userId || !notifList || !notifEmpty || !notifError) return

    notifError.classList.add('hidden')
    notifError.textContent = ''
    notifEmpty.classList.add('hidden')
    notifList.innerHTML = ''

    try {
      const items = await getJson<NotificationResponse[]>(`/notifications?userId=${userId}`)
      const list = Array.isArray(items) ? items : []

      notifList.innerHTML = list.map(renderNotifItem).join('')
      notifEmpty.classList.toggle('hidden', list.length !== 0)

      const unread = list.reduce((acc, x) => acc + (x && !x.read ? 1 : 0), 0)
      setNotifBadge(unread)
    } catch (e) {
      notifError.textContent = e instanceof Error ? e.message : 'Failed to load notifications'
      notifError.classList.remove('hidden')
      notifEmpty.classList.add('hidden')
      setNotifBadge(0)
    }
  }

  if (notifBtn && notifBadge && notifModal && notifCloseBtn && notifMarkAllBtn && notifList && notifEmpty && notifError && userId) {
    const closeNotifications = () => {
      notifModal.classList.add('hidden')
      document.body.classList.remove('overflow-hidden')
      notifBtn.focus()
    }

    const openNotifications = () => {
      notifModal.classList.remove('hidden')
      document.body.classList.add('overflow-hidden')
      notifCloseBtn.focus()
      void loadNotifications()
    }

    notifBtn.addEventListener('click', openNotifications)
    notifCloseBtn.addEventListener('click', closeNotifications)

    notifModal.addEventListener('click', (e) => {
      const target = e.target as Element | null
      if (target?.closest('[data-modal-close="true"]')) closeNotifications()
    })

    notifModal.addEventListener('keydown', (e) => {
      const ev = e as KeyboardEvent
      if (ev.key === 'Escape' && !notifModal.classList.contains('hidden')) closeNotifications()
    })

    notifMarkAllBtn.addEventListener('click', () => {
      void (async () => {
        try {
          await patchJson<UnreadCountResponse>(`/notifications/read-all?userId=${userId}`, {})
          await loadNotifications()
        } catch (e) {
          notifError.textContent = e instanceof Error ? e.message : 'Failed to mark all as read'
          notifError.classList.remove('hidden')
        }
      })()
    })

    notifList.addEventListener('click', (e) => {
      const target = e.target as Element | null
      const row = target?.closest<HTMLElement>('[data-notif-id]')
      if (!row) return

      const id = Number(row.getAttribute('data-notif-id') || '0')
      if (!id) return

      void (async () => {
        try {
          await patchJson<NotificationResponse>(`/notifications/${id}/read?userId=${userId}`, {})
          await loadNotifications()
        } catch (err) {
          notifError.textContent = err instanceof Error ? err.message : 'Failed to mark as read'
          notifError.classList.remove('hidden')
        }
      })()
    })

    void loadNotifBadge()
  }

  if (!toggle || !menu) return

  const setExpanded = (expanded: boolean) => {
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false')
  }

  toggle.addEventListener('click', () => {
    const isHidden = menu.classList.contains('hidden')
    menu.classList.toggle('hidden')
    setExpanded(isHidden)
  })

  menu.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden')
      setExpanded(false)
    })
  })
}
