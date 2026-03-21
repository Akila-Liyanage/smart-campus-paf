export function createFooter() {
  return `
    <footer id="contact" class="border-t border-slate-200/60 bg-white">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="grid gap-10 md:grid-cols-3">
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white font-black">C</span>
              <div>
                <div class="text-sm font-black text-slate-900">Campus Student Helper</div>
                <div class="text-xs text-slate-500">One place for campus essentials</div>
              </div>
            </div>
            <p class="text-sm text-slate-600 leading-relaxed">
              Built to help students move faster: schedules, announcements, resources, and campus services in one clean experience.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-8 md:col-span-2">
            <div class="space-y-3">
              <div class="text-xs font-black uppercase tracking-widest text-slate-400">Product</div>
              <a href="#features" class="block text-sm font-semibold text-slate-700 hover:text-blue-700">Features</a>
              <a href="#how" class="block text-sm font-semibold text-slate-700 hover:text-blue-700">How it works</a>
              <a href="#cta" class="block text-sm font-semibold text-slate-700 hover:text-blue-700">Get started</a>
            </div>
            <div class="space-y-3">
              <div class="text-xs font-black uppercase tracking-widest text-slate-400">Support</div>
              <a href="#contact" class="block text-sm font-semibold text-slate-700 hover:text-blue-700">Contact</a>
              <a href="#" class="block text-sm font-semibold text-slate-700 hover:text-blue-700">Privacy</a>
              <a href="#" class="block text-sm font-semibold text-slate-700 hover:text-blue-700">Terms</a>
            </div>
          </div>
        </div>

        <div class="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/60 pt-8">
          <div class="text-xs text-slate-500">© 2026 Campus Student Helper. All rights reserved.</div>
          <div class="flex items-center gap-4 text-xs text-slate-500">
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
