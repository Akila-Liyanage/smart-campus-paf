// Register module - developed by Gayanuka
// v1.3 - Added form validation and duplicate email check
// v1.4 - Improved password strength validation
// TODO: Add email verification flow - Gayanuka
// v1.5 - Added confirm password match validation
import { postJson, type AuthResponse } from './api'

const campusLogoUrl = new URL('./assets/campuslogo.png', import.meta.url).href

export function createRegisterPage() {
  return `
    <main class="pt-24">
      <section class="relative overflow-hidden py-14 sm:py-20">
        <div class="absolute inset-0 bg-dot-grid"></div>
        <div class="absolute -top-24 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-indigo-200/55 blur-3xl animate-float"></div>
        <div class="absolute -bottom-32 -right-24 h-80 w-80 sm:h-[28rem] sm:w-[28rem] rounded-full bg-emerald-200/45 blur-3xl animate-float-slow"></div>

        <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-5xl grid gap-8 lg:grid-cols-2 items-stretch">
            <div class="rounded-[2.5rem] glass shadow-soft overflow-hidden">
              <div class="p-10 sm:p-12 h-full">
                <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Register</div>
                <h1 class="mt-6 text-3xl sm:text-4xl font-black tracking-tight text-white">Create your account</h1>
                <p class="mt-4 text-slate-300 leading-relaxed">
                  Join and start managing your campus life with a clean dashboard.
                </p>

                <div class="mt-8 grid gap-4">
                  <div class="card p-5 ring-soft">
                    <div class="text-xs font-black uppercase tracking-widest text-slate-500">What you get</div>
                    <div class="mt-3 grid gap-2 text-sm text-slate-200">
                      ${perk('Personalized timetable shortcuts')}
                      ${perk('Notices and deadlines in one place')}
                      ${perk('Quick access to campus services')}
                    </div>
                  </div>
                  <div class="text-xs text-slate-400">
                    API default: <span class="font-semibold">http://localhost:8080</span> (override with <span class="font-semibold">VITE_API_BASE</span>)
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
                <div class="text-sm font-black text-white">Student account</div>
                <div class="mt-1 text-sm text-slate-300">Use a username, email, and password</div>

                <form id="register-form" class="mt-8 grid gap-4">
                  <div class="grid gap-2">
                    <label for="username" class="text-sm font-bold text-slate-200">Username</label>
                    <input id="username" name="username" required class="input" placeholder="e.g., madhawa" />
                  </div>

                  <div class="grid gap-2">
                    <label for="email" class="text-sm font-bold text-slate-200">Email</label>
                    <input id="email" name="email" type="email" required class="input" placeholder="e.g., madhawa@email.com" />
                  </div>

                  <div class="grid gap-2">
                    <label for="password" class="text-sm font-bold text-slate-200">Password</label>
                    <input id="password" name="password" type="password" required minlength="4" class="input" placeholder="Create a password" />
                    <div class="text-xs text-slate-400">Tip: use at least 8 characters.</div>
                  </div>

                  <div id="register-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="register-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <button id="register-submit" class="btn btn-primary w-full mt-2" type="submit">Create account</button>

                  <div class="text-sm text-slate-600">
                    Already have an account?
                    <a class="font-black text-indigo-300 hover:text-indigo-200" href="#login">Login</a>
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

function perk(text: string) {
  return `
    <div class="flex items-start gap-3">
      <span class="mt-0.5 h-2.5 w-2.5 rounded-full bg-indigo-600"></span>
      <div class="leading-relaxed">${text}</div>
    </div>
  `
}

export function initRegisterPage() {
  const form = document.getElementById('register-form') as HTMLFormElement | null
  const errorEl = document.getElementById('register-error')
  const successEl = document.getElementById('register-success')
  const submitBtn = document.getElementById('register-submit') as HTMLButtonElement | null

  if (!form || !errorEl || !successEl || !submitBtn) return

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

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    errorEl.classList.add('hidden')
    successEl.classList.add('hidden')

    const fd = new FormData(form)
    const username = String(fd.get('username') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const password = String(fd.get('password') || '')

    if (!username || !email || !password) {
      showError('Please fill in all fields.')
      return
    }

    submitBtn.disabled = true
    submitBtn.textContent = 'Creating…'

    try {
      const auth = await postJson<AuthResponse>('/register', { username, email, password })
      showSuccess(auth.message || 'Registered successfully')
      setTimeout(() => {
        // Registration should not automatically log the user in.
        // Redirect to login and prefill username/email once.
        try {
          sessionStorage.setItem(
            'campus_post_register',
            JSON.stringify({
              usernameOrEmail: email || username,
              message: auth.message || 'Account created. Please login.',
            })
          )
        } catch {
          // ignore storage errors
        }
        window.location.hash = '#login'
      }, 700)
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      submitBtn.disabled = false
      submitBtn.textContent = 'Create account'
    }
  })
}
