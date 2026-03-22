export function createFooter() {
  return `
    <footer id="contact" class="border-t border-white/10 bg-slate-950/40 backdrop-blur-2xl">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="grid gap-10 md:grid-cols-3">
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-sky-600 to-cyan-500 text-white font-black">C</span>
              <div>
                <div class="text-sm font-black text-white">Campus Student Helper</div>
                <div class="text-xs text-slate-300">One place for campus essentials</div>
              </div>
            </div>
            <p class="text-sm text-slate-300 leading-relaxed">
              Built to help students move faster: schedules, announcements, resources, and campus services in one clean experience.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-8 md:col-span-2">
            <div class="space-y-3">
              <div class="text-xs font-black uppercase tracking-widest text-slate-400">Product</div>
              <a href="#features" class="block text-sm font-semibold text-slate-200 hover:text-white">Features</a>
              <a href="#how" class="block text-sm font-semibold text-slate-200 hover:text-white">How it works</a>
              <a href="#cta" class="block text-sm font-semibold text-slate-200 hover:text-white">Get started</a>
            </div>
            <div class="space-y-3">
              <div class="text-xs font-black uppercase tracking-widest text-slate-400">Support</div>
              <a href="#contact" class="block text-sm font-semibold text-slate-200 hover:text-white">Contact</a>
              <a href="#" class="block text-sm font-semibold text-slate-200 hover:text-white">Privacy</a>
              <a href="#" class="block text-sm font-semibold text-slate-200 hover:text-white">Terms</a>
            </div>
          </div>
        </div>

        <div class="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-8">
          <div class="text-xs text-slate-400">© 2026 Campus Student Helper. All rights reserved.</div>
          <div class="flex items-center gap-4 text-xs text-slate-400">
            <span class="inline-flex items-center gap-2">
              <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
              Status: Online
            </span>
            <span class="hidden sm:inline">•</span>
            <span>Made for students</span>
          </div>
        </div>
      </div>
    </footer>
  `
}
