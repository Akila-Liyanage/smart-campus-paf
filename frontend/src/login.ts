// Login module - developed by Gayanuka
// v2.1 - Added input validation and error handling
// v2.2 - Improved session management and security
// TODO: Add remember me functionality - Gayanuka
// v2.3 - Fixed login redirect after session timeout
import { getApiBase, postJson, saveAuth, type AuthResponse } from './api'
import { isAdminUser } from './admin'

const campusLogoUrl = new URL('./assets/campuslogo.png', import.meta.url).href
export function createLoginPage() {
  return `
    <main class="pt-24">
      <section class="relative overflow-hidden py-14 sm:py-20">
        <div class="absolute inset-0 bg-dot-grid"></div>
        <div class="absolute -top-24 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-indigo-200/55 blur-3xl animate-float"></div>
        <div class="absolute -bottom-32 -right-24 h-80 w-80 sm:h-[28rem] sm:w-[28rem] rounded-full bg-sky-200/45 blur-3xl animate-float-slow"></div>

        <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-5xl grid gap-8 lg:grid-cols-2 items-stretch">
            <div class="rounded-[2.5rem] bg-slate-900 text-white overflow-hidden shadow-soft">
              <div class="relative p-10 sm:p-12 h-full">
                <div class="absolute inset-0 opacity-40 bg-gradient-to-r from-indigo-600 via-sky-600 to-cyan-500 bg-[length:200%_100%] animate-shimmer"></div>
                <div class="relative">
                  <div class="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 py-1 text-xs font-black uppercase tracking-widest">Campus Student Helper</div>
                  <h1 class="mt-6 text-3xl sm:text-4xl font-black tracking-tight">Welcome back</h1>
                  <p class="mt-4 text-white/80 leading-relaxed">
                    Sign in to access your timetable, notices, and saved campus tools.
                  </p>

                  <div class="mt-8 grid gap-3 text-sm text-white/85">
                    ${bullet('One dashboard for daily campus life')}
                    ${bullet('Fast access to announcements and deadlines')}
                    ${bullet('Mobile-first, clean and focused UI')}
                  </div>
                </div>
              </div>
            </div>

            <div class="rounded-[2.5rem] glass shadow-soft overflow-hidden">
              <div class="p-8 sm:p-10">
                <div class="flex items-center justify-center">
                  <div class="inline-flex items-center justify-center rounded-2xl px-4 py-3" style="background: color-mix(in srgb, var(--text) 6%, transparent); border: 1px solid var(--border);">
                    <img src="${campusLogoUrl}" alt="Campus logo" class="h-10 w-auto object-contain" />
                  </div>
                </div>
                <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Login</div>
                <div class="mt-2 text-sm text-slate-300">Use your username or email</div>

                <form id="login-form" class="mt-8 grid gap-4">
                  <div class="grid gap-2">
                    <label for="usernameOrEmail" class="text-sm font-bold text-slate-200">Username or Email</label>
                    <input
                      id="usernameOrEmail"
                      name="usernameOrEmail"
                      required
                      class="input"
                      placeholder="e.g., madhawa or madhawa@email.com"
                    />
                  </div>

                  <div class="grid gap-2">
                    <label for="password" class="text-sm font-bold text-slate-200">Password</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      class="input"
                      placeholder="Your password"
                    />
                  </div>

                  <div id="login-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="login-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <button id="login-submit" class="btn btn-primary w-full mt-2" type="submit">Login</button>

                  <button id="google-login" class="btn btn-outline w-full" type="button">Continue with Google</button>

                  <div class="text-sm text-slate-600">
                    Don’t have an account?
                    <a class="font-black text-indigo-300 hover:text-indigo-200" href="#register">Register</a>
                  </div>

                  <div class="pt-2 text-xs text-slate-400">
                    API default: <span class="font-semibold">http://localhost:8080</span> (override with <span class="font-semibold">VITE_API_BASE</span>)
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
}

function bullet(text: string) {
  return `
    <div class="flex items-start gap-3">
      <span class="mt-1 inline-flex h-5 w-5 items-center justify-center rounded-lg bg-white/10 border border-white/10">
        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
      </span>
      <div class="leading-relaxed">${text}</div>
    </div>
  `
}

export function initLoginPage() {
  const form = document.getElementById('login-form') as HTMLFormElement | null
  const errorEl = document.getElementById('login-error')
  const successEl = document.getElementById('login-success')
  const submitBtn = document.getElementById('login-submit') as HTMLButtonElement | null
  const googleBtn = document.getElementById('google-login') as HTMLButtonElement | null
  const usernameOrEmailInput = document.getElementById('usernameOrEmail') as HTMLInputElement | null

  if (!form || !errorEl || !successEl || !submitBtn) return

  // If user just registered, prefill login and show a hint.
  try {
    const raw = sessionStorage.getItem('campus_post_register')
    if (raw) {
      sessionStorage.removeItem('campus_post_register')
      const parsed = JSON.parse(raw) as { usernameOrEmail?: string; message?: string }
      if (usernameOrEmailInput && parsed.usernameOrEmail) {
        usernameOrEmailInput.value = String(parsed.usernameOrEmail)
      }
      const msg = (parsed.message && String(parsed.message)) || 'Account created. Please login.'
      successEl.textContent = msg
      successEl.classList.remove('hidden')
    }
  } catch {
    // ignore
  }

  const showError = (message: string) => {
    successEl.classList.add('hidden')
    errorEl.textContent = message
    errorEl.classList.remove('hidden')
  }

  const showSuccess = (message: string) => {
    errorEl.classList.add('hidden')
    successEl.textContent = message
    successEl.classList.remove('hidden')
  }

  // OAuth redirect handling: backend redirects to #login?oauth=google&payload=... or &error=...
  try {
    const rawHash = window.location.hash || ''
    const [path, query] = rawHash.split('?')
    if ((path || '').toLowerCase() === '#login' && query) {
      const params = new URLSearchParams(query)
      const oauthError = params.get('error')
      const payload = params.get('payload')

      if (oauthError) {
        showError(oauthError)
      } else if (payload) {
        const json = decodeBase64Url(payload)
        const auth = JSON.parse(json) as AuthResponse
        saveAuth(auth)
        showSuccess(auth.message || 'Login successful')
        setTimeout(() => {
          if (auth.role === 'TECHNICIAN') {
            window.location.hash = '#technician'
          } else if (auth.role === 'ADMIN' || isAdminUser(auth, auth.email || auth.username || '')) {
            window.location.hash = '#admin'
          } else {
            window.location.hash = '#home'
          }
        }, 300)
      }
    }
  } catch {
    // ignore
  }

  googleBtn?.addEventListener('click', () => {
    const base = getApiBase()
    window.location.href = `${base}/oauth2/authorization/google`
  })

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    errorEl.classList.add('hidden')
    successEl.classList.add('hidden')

    const fd = new FormData(form)
    const usernameOrEmail = String(fd.get('usernameOrEmail') || '').trim()
    const password = String(fd.get('password') || '')

    if (!usernameOrEmail || !password) {
      showError('Please fill in all fields.')
      return
    }

    submitBtn.disabled = true
    submitBtn.textContent = 'Logging in…'

    try {
      const auth = await postJson<AuthResponse>('/login', { usernameOrEmail, password })
      saveAuth(auth)
      showSuccess(auth.message || 'Login successful')
      setTimeout(() => {
        if (auth.role === 'TECHNICIAN') {
          window.location.hash = '#technician'
        } else if (auth.role === 'ADMIN' || isAdminUser(auth, usernameOrEmail)) {
          window.location.hash = '#admin'
        } else {
          window.location.hash = '#home'
        }
      }, 600)
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      submitBtn.disabled = false
      submitBtn.textContent = 'Login'
    }
  })
}

function decodeBase64Url(input: string) {
  let v = String(input || '')
  v = v.replace(/-/g, '+').replace(/_/g, '/')
  const pad = v.length % 4
  if (pad) v += '='.repeat(4 - pad)
  return atob(v)
}
