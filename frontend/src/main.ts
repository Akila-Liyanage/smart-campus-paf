import './style.css'
import { createNavbar, initNavbar } from './navbar'
import { loadAuth } from './api'
import { createHomePage, initHomePage } from './home'
import { createFooter } from './footer'
import { initTheme } from './theme'
import { createLoginPage, initLoginPage } from './login'
import { createRegisterPage, initRegisterPage } from './register'
import { createSchedulePage } from './schedule.ts'
import { createResourcesPage, initResourcesPage } from './resources'
import { createBookingsPage, initBookingsPage } from './bookings'
import { createTicketsPage, initTicketsPage } from './tickets'
import { createAdminDashboardPage, initAdminDashboardPage } from './admin'
import { createSettingsPage } from './settings.ts'
import { createProfilePage, initProfilePage } from './profile'
import { createTechnicianDashboardPage, initTechnicianDashboardPage } from './technician'

const app = (() => {
  const el = document.querySelector<HTMLDivElement>('#app')
  if (!el) throw new Error('Missing #app root element')
  return el
})()

type Route =
  | 'home'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'schedule'
  | 'resources'
  | 'settings'
  | 'bookings'
  | 'tickets'
  | 'profile'
  | 'admin'
  | 'technician'

function getHashValue() {
  const raw = (window.location.hash || '').replace('#', '').trim()
  const pathOnly = raw.split('?')[0] || ''
  return pathOnly.trim().toLowerCase()
}

function getRouteFromHash(): Route {
  const raw = getHashValue()
  if (raw === 'login') return 'login'
  if (raw === 'register') return 'register'
  if (raw === 'dashboard') return 'dashboard'
  if (raw === 'schedule') return 'schedule'
  if (raw === 'resources') return 'resources'
  if (raw === 'settings') return 'settings'
  if (raw === 'bookings') return 'bookings'
  if (raw === 'tickets') return 'tickets'
  if (raw === 'profile') return 'profile'
  if (raw === 'admin' || raw === 'admin-dashboard') return 'admin'
  if (raw === 'technician' || raw === 'technician-dashboard') return 'technician'
  return 'home'
}

function getPageHtml(route: Route) {
  if (route === 'login') return createLoginPage()
  if (route === 'register') return createRegisterPage()
  if (route === 'dashboard') return createHomePage()
  if (route === 'schedule') return createSchedulePage()
  if (route === 'resources') return createResourcesPage()
  if (route === 'settings') return createSettingsPage()
  if (route === 'bookings') return createBookingsPage()
  if (route === 'tickets') return createTicketsPage()
  if (route === 'profile') return createProfilePage()
  if (route === 'admin') return createAdminDashboardPage()
  if (route === 'technician') return createTechnicianDashboardPage()
  return createHomePage()
}

function initPage(route: Route) {
  if (route === 'home' || route === 'dashboard') initHomePage()
  if (route === 'login') initLoginPage()
  if (route === 'register') initRegisterPage()
  if (route === 'resources') initResourcesPage()
  if (route === 'bookings') initBookingsPage()
  if (route === 'tickets') initTicketsPage()
  if (route === 'profile') initProfilePage()
  if (route === 'admin') initAdminDashboardPage()
  if (route === 'technician') initTechnicianDashboardPage()
}

function guardRoute(route: Route): Route {
  const auth = loadAuth()
  if (route === 'resources' && auth?.role === 'TECHNICIAN') return 'technician'
  if (route === 'tickets' && auth?.role === 'TECHNICIAN') return 'technician'
  if (route === 'bookings' && auth?.role === 'TECHNICIAN') return 'technician'
  return route
}

function render() {
  const route = guardRoute(getRouteFromHash())
  const hashValue = getHashValue()

  const staleModal = document.getElementById('booking-create-modal')
  if (staleModal && staleModal.parentElement === document.body) {
    staleModal.remove()
  }

  app.innerHTML = `
    ${createNavbar()}
    ${getPageHtml(route)}
    ${createFooter()}
  `

  initNavbar()
  initPage(route)

  if (route === 'home' && hashValue && hashValue !== 'home') {
    const el = document.getElementById(hashValue)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

window.addEventListener('hashchange', render)
window.addEventListener('auth:changed', render)
initTheme()
render()
