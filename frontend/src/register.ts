import { postJson, saveAuth, type AuthResponse } from './api'

export function createRegisterPage() {
  return `
    <main class="pt-24">
      <section class="py-16 sm:py-20">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-xl">
            <div class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Register</div>
            <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Create your account</h1>
            <p class="mt-3 text-slate-600">Use a username, email, and password to get started.</p>

            <div class="mt-10 rounded-[2rem] glass shadow-soft overflow-hidden">
              <div class="p-6 sm:p-8">
                <form id="register-form" class="grid gap-4">
                  <div class="grid gap-2">
                    <label for="username" class="text-sm font-bold text-slate-700">Username</label>
                    <input
                      id="username"
                      name="username"
                      required
                      class="w-full rounded-xl bg-white/70 border border-white/50 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
                      placeholder="e.g., madhawa"
                    />
                  </div>

                  <div class="grid gap-2">
                    <label for="email" class="text-sm font-bold text-slate-700">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      class="w-full rounded-xl bg-white/70 border border-white/50 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
                      placeholder="e.g., madhawa@email.com"
                    />
                  </div>

                  <div class="grid gap-2">
                    <label for="password" class="text-sm font-bold text-slate-700">Password</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      minlength="4"
                      class="w-full rounded-xl bg-white/70 border border-white/50 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
                      placeholder="Create a password"
                    />
                    <div class="text-xs text-slate-500">Tip: use at least 8 characters.</div>
                  </div>

                  <div id="register-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                  <div id="register-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>

                  <button
                    id="register-submit"
                    class="mt-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 transition-colors"
                    type="submit"
                  >
                    Create account
                  </button>

                  <div class="text-sm text-slate-600">
                    Already have an account?
                    <a class="font-black text-blue-700 hover:text-blue-800" href="#login">Login</a>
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
      saveAuth(auth)
      showSuccess(auth.message || 'Registered successfully')
      setTimeout(() => {
        window.location.hash = '#home'
      }, 700)
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      submitBtn.disabled = false
      submitBtn.textContent = 'Create account'
    }
  })
}
