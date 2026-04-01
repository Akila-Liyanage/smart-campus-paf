export function createSettingsPage() {
  return `
    <main class="pt-24">
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div class="card shadow-soft p-6 sm:p-8">
          <div class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black uppercase tracking-widest" style="background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--text); border: 1px solid color-mix(in srgb, var(--accent) 30%, var(--border));">
            <i class="fa-solid fa-gear"></i>
            Settings
          </div>

          <h1 class="mt-4 text-3xl sm:text-4xl font-black tracking-tight" style="color: var(--text);">Preferences</h1>
          <p class="mt-2 text-sm sm:text-base" style="color: var(--muted);">
            Theme preference is saved automatically to your browser and can be changed using the toggle in the top navigation bar.
          </p>
        </div>
      </section>
    </main>
  `
}
