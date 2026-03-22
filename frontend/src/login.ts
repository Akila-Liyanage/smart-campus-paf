import { postJson, saveAuth, type AuthResponse } from './api'

export function createLoginPage() {
  return `
    <main class="pt-24">
      <section class="py-16 sm:py-20">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-xl">
            <div class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Login</div>
            <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Welcome back</h1>
            <p class="mt-3 text-slate-600">Sign in with your username or email.</p>

            <div class="mt-10 rounded-[2rem] glass shadow-soft overflow-hidden">
              <div class="p-6 sm:p-8">
                <form id="login-form" class="grid gap-4">
                  <div class="grid gap-2">
                    <label for="usernameOrEmail" class="text-sm font-bold text-slate-700">Username or Email</label>
                    <input
                      id="usernameOrEmail"
                      name="usernameOrEmail"
                      required
                      class="w-full rounded-xl bg-white/70 border border-white/50 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
                      placeholder="e.g., madhawa or madhawa@email.com"
                    />
                  </div>

                  <div class="grid gap-2">
                    <label for="password" class="text-sm font-bold text-slate-700">Password</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      class="w-full rounded-xl bg-white/70 border border-white/50 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
                      placeholder="Your password"
                    />
                  </div>

                  <div id="login-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="login-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <button
                    id="login-submit"
                    class="mt-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 transition-colors"
                    type="submit"
                  >
                    Login
                  </button>

                  <div class="text-sm text-slate-600">
                    Don’t have an account?
                    <a class="font-black text-blue-700 hover:text-blue-800" href="#register">Register</a>
                  </div>
                </form>
              </div>
            </div>

            <div class="mt-6 text-xs text-slate-500">
              API default: <span class="font-semibold">http://localhost:8080</span> (override with <span class="font-semibold">VITE_API_BASE</span>)
            </div>
          </div>
        </div>
      </section>
    </main>
  `
}

export function initLoginPage() {
  const form = document.getElementById('login-form') as HTMLFormElement | null
  const errorEl = document.getElementById('login-error')
  const successEl = document.getElementById('login-success')
  const submitBtn = document.getElementById('login-submit') as HTMLButtonElement | null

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
        window.location.hash = '#home'
      }, 600)
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      submitBtn.disabled = false
      submitBtn.textContent = 'Login'
    }
  })
}
