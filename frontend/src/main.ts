import './style.css'
import { createNavbar, initNavbar } from './navbar'
import { createHomePage } from './home'
import { createFooter } from './footer'
import { createLoginPage, initLoginPage } from './login'
import { createRegisterPage, initRegisterPage } from './register'

const app = (() => {
  const el = document.querySelector<HTMLDivElement>('#app')
  if (!el) throw new Error('Missing #app root element')
  return el
})()

type Route = 'home' | 'login' | 'register'

function getHashValue() {
  return (window.location.hash || '').replace('#', '').trim().toLowerCase()
}

function getRouteFromHash(): Route {
  const raw = getHashValue()
  if (raw === 'login') return 'login'
  if (raw === 'register') return 'register'
  return 'home'
}

function getPageHtml(route: Route) {
  if (route === 'login') return createLoginPage()
  if (route === 'register') return createRegisterPage()
  return createHomePage()
}

function initPage(route: Route) {
  if (route === 'login') initLoginPage()
  if (route === 'register') initRegisterPage()
}

function render() {
  const route = getRouteFromHash()
  const hashValue = getHashValue()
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
render()
