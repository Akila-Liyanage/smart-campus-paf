import './style.css'
import { createNavbar, initNavbar } from './navbar'
import { createHomePage } from './home'
import { createFooter } from './footer'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) {
  throw new Error('Missing #app root element')
}

app.innerHTML = `
  ${createNavbar()}
  ${createHomePage()}
  ${createFooter()}
`

initNavbar()
