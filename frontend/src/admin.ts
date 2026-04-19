import { clearAuth, getJson, loadAuth, postJson, type AuthResponse } from './api'
import { createBookingsPage, initBookingsPage } from './bookings'
import { createResourcesPage, initResourcesPage } from './resources'
import { createTicketsPage, initTicketsPage } from './tickets'

type AdminCheck = {
  isAdmin: boolean
  displayName: string
}

function getAdminCheck(): AdminCheck {
  const auth = loadAuth()
  const username = (auth?.username || '').trim().toLowerCase()
  const email = (auth?.email || '').trim().toLowerCase()

  const isAdmin = auth?.role === 'ADMIN' || username === 'admin' || email === 'admin@campus.com'
  const displayName = (auth?.username || auth?.email || 'Admin').trim()

  return { isAdmin, displayName }
}

export function createAdminDashboardPage() {
  const { isAdmin, displayName } = getAdminCheck()

  if (!isAdmin) {
    return `
      <main class="pt-24">
        <section class="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
            <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Admin</div>
            <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Access denied</h1>
            <p class="mt-3 text-slate-300 leading-relaxed max-w-2xl">
              This area is for admins only. Please login with an admin account.
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a class="btn btn-primary" href="#login">Go to Login</a>
              <a class="btn btn-outline" href="#dashboard">Back to Dashboard</a>
            </div>
            <div class="mt-6 text-xs text-slate-400">
              Admin rule: username <span class="font-semibold text-slate-200">admin</span> OR email <span class="font-semibold text-slate-200">admin@campus.com</span>.
            </div>
          </div>
        </section>
      </main>
    `
  }

  const initials = displayName.slice(0, 2).toUpperCase()

  return `
    <style>
      /* ══════════════════════════════════════════
         NEXT-LEVEL ADMIN SIDEBAR
      ══════════════════════════════════════════ */

      .admin-layout {
        display: grid;
        gap: 1.5rem;
        align-items: start;
      }
      @media (min-width: 1024px) {
        .admin-layout {
          grid-template-columns: 17rem 1fr;
        }
      }

      /* Embed the standalone Resources page inside admin tabs */
      #admin-tab-resources > main {
        padding-top: 0 !important;
        padding-bottom: 0 !important;
      }
      /* The standalone resources page is centered with max-width + its own padding.
         When embedded inside admin, make it use the admin content width. */
      #admin-tab-resources > main > section {
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
      }
      /* Make the resource cards grid look good inside the admin content area */
      #admin-tab-resources #resource-list {
        grid-template-columns: repeat(1, minmax(0, 1fr)) !important;
        justify-content: stretch;
      }

      @media (min-width: 640px) {
        #admin-tab-resources #resource-list {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
      }

      @media (min-width: 1024px) {
        #admin-tab-resources #resource-list {
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        }
      }

      /* Embed the standalone Bookings page inside admin tabs */
      #admin-tab-bookings > main {
        padding-top: 0 !important;
        padding-bottom: 0 !important;
      }
      #admin-tab-bookings > main > section {
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
      }

      /* Embed the standalone Tickets page inside admin tabs */
      #admin-tab-tickets > main {
        padding-top: 0 !important;
        padding-bottom: 0 !important;
      }
      #admin-tab-tickets > main > section {
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
      }

      /* ── Sidebar shell ── */
      .admin-sidebar {
        position: sticky;
        top: 6.5rem;
        border-radius: 24px;
        background: linear-gradient(
          160deg,
          color-mix(in srgb, var(--card) 94%, var(--accent)) 0%,
          var(--card) 60%
        );
        border: 1px solid color-mix(in srgb, var(--accent) 22%, var(--border));
        box-shadow:
          0 0 0 1px color-mix(in srgb, var(--accent) 8%, transparent) inset,
          0 28px 72px rgba(0, 0, 0, 0.5),
          0 4px 8px rgba(0, 0, 0, 0.3);
        overflow: hidden;
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
      }

      /* Animated rainbow top strip */
      .admin-sidebar::before {
        content: '';
        display: block;
        height: 3px;
        background: linear-gradient(90deg,
          #6366f1, #818cf8, #a78bfa, #c084fc, #818cf8, #6366f1
        );
        background-size: 300% 100%;
        animation: adminGlow 5s linear infinite;
      }
      @keyframes adminGlow {
        0%   { background-position: 0% 50%; }
        100% { background-position: 300% 50%; }
      }

      .admin-sidebar-body {
        padding: 1.25rem 0.875rem 0.875rem;
        display: flex;
        flex-direction: column;
      }

      /* ── User card ── */
      .admin-user-card {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 0.875rem;
        border-radius: 16px;
        background: color-mix(in srgb, var(--accent) 9%, transparent);
        border: 1px solid color-mix(in srgb, var(--accent) 24%, var(--border));
        margin-bottom: 1.25rem;
      }
      .admin-avatar {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: linear-gradient(135deg, #6366f1 0%, #a78bfa 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.875rem;
        font-weight: 900;
        color: #fff;
        letter-spacing: 0.04em;
        flex-shrink: 0;
        box-shadow:
          0 0 0 2px color-mix(in srgb, #6366f1 35%, transparent),
          0 4px 12px color-mix(in srgb, #6366f1 30%, transparent);
      }
      .admin-user-info { min-width: 0; }
      .admin-user-name {
        font-size: 0.8125rem;
        font-weight: 800;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .admin-role-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        margin-top: 0.2rem;
        font-size: 0.625rem;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: #818cf8;
        background: color-mix(in srgb, #6366f1 12%, transparent);
        border: 1px solid color-mix(in srgb, #6366f1 28%, transparent);
        border-radius: 99px;
        padding: 0.1rem 0.55rem;
      }
      .admin-role-dot {
        width: 5px; height: 5px;
        border-radius: 50%;
        background: #6366f1;
        box-shadow: 0 0 4px #6366f1;
        animation: pulseDot 2s ease-in-out infinite;
      }
      @keyframes pulseDot {
        0%, 100% { opacity: 1; transform: scale(1); }
        50%       { opacity: 0.5; transform: scale(0.7); }
      }

      /* ── Section label ── */
      .admin-nav-group {
        font-size: 0.6rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: color-mix(in srgb, var(--text) 32%, transparent);
        padding: 0 0.5rem;
        margin: 1rem 0 0.4rem;
      }
      .admin-nav-group:first-of-type {
        margin-top: 0;
      }

      /* ── Nav item ── */
      .admin-nav-item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.68rem 0.875rem;
        border-radius: 13px;
        text-decoration: none;
        cursor: pointer;
        font-size: 0.8125rem;
        font-weight: 700;
        color: color-mix(in srgb, var(--text) 65%, transparent);
        border: 1px solid transparent;
        margin-bottom: 2px;
        transition:
          background 180ms ease,
          color 180ms ease,
          border-color 180ms ease,
          transform 180ms ease,
          box-shadow 180ms ease;
        user-select: none;
      }
      .admin-nav-item:hover {
        background: color-mix(in srgb, var(--text) 6%, transparent);
        color: var(--text);
        transform: translateX(4px);
      }
      .admin-nav-item.active {
        color: var(--text);
        background: color-mix(in srgb, #6366f1 16%, transparent);
        border-color: color-mix(in srgb, #6366f1 30%, var(--border));
        box-shadow:
          0 0 0 1px color-mix(in srgb, #6366f1 18%, transparent) inset,
          0 4px 16px color-mix(in srgb, #6366f1 12%, transparent);
      }
      /* Left accent pill for active state */
      .admin-nav-item.active::before {
        content: '';
        position: absolute;
        left: 0;
        top: 22%;
        height: 56%;
        width: 3px;
        border-radius: 0 3px 3px 0;
        background: linear-gradient(180deg, #6366f1, #a78bfa);
        box-shadow: 0 0 10px #6366f1;
      }

      /* ── Nav icon ── */
      .admin-nav-icon {
        width: 1.1rem;
        height: 1.1rem;
        flex-shrink: 0;
        stroke: color-mix(in srgb, var(--text) 45%, transparent);
        transition: stroke 180ms ease, filter 180ms ease;
      }
      .admin-nav-item:hover .admin-nav-icon {
        stroke: #818cf8;
      }
      .admin-nav-item.active .admin-nav-icon {
        stroke: #818cf8;
        filter: drop-shadow(0 0 5px color-mix(in srgb, #6366f1 70%, transparent));
      }

      /* ── Chevron ── */
      .admin-nav-chevron {
        margin-left: auto;
        width: 0.9rem;
        height: 0.9rem;
        flex-shrink: 0;
        stroke: color-mix(in srgb, var(--text) 22%, transparent);
        transition: stroke 180ms ease, transform 180ms ease;
      }
      .admin-nav-item:hover .admin-nav-chevron { stroke: #818cf8; transform: translateX(2px); }
      .admin-nav-item.active .admin-nav-chevron { stroke: #818cf8; transform: translateX(2px); }

      /* ── Pill badge ── */
      .admin-nav-badge {
        margin-left: auto;
        font-size: 0.575rem;
        font-weight: 900;
        letter-spacing: 0.07em;
        text-transform: uppercase;
        padding: 0.2em 0.55em;
        border-radius: 99px;
        background: linear-gradient(135deg, #6366f1, #818cf8);
        color: #fff;
        box-shadow: 0 0 8px color-mix(in srgb, #6366f1 50%, transparent);
        animation: badgePop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
      }
      @keyframes badgePop {
        from { transform: scale(0); opacity: 0; }
        to   { transform: scale(1); opacity: 1; }
      }

      /* ── Divider ── */
      .admin-sidebar-sep {
        height: 1px;
        margin: 1rem 0.25rem;
        background: linear-gradient(90deg,
          transparent,
          var(--border) 30%,
          color-mix(in srgb, var(--accent) 20%, var(--border)) 50%,
          var(--border) 70%,
          transparent
        );
      }

      /* ── Logout button ── */
      .admin-logout-btn {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        width: 100%;
        padding: 0.68rem 0.875rem;
        border-radius: 13px;
        background: color-mix(in srgb, #ef4444 7%, transparent);
        border: 1px solid color-mix(in srgb, #ef4444 20%, transparent);
        color: #f87171;
        font-size: 0.8125rem;
        font-weight: 700;
        cursor: pointer;
        text-align: left;
        transition:
          background 180ms ease,
          border-color 180ms ease,
          transform 180ms ease,
          box-shadow 180ms ease,
          color 180ms ease;
      }
      .admin-logout-btn:hover {
        background: color-mix(in srgb, #ef4444 15%, transparent);
        border-color: color-mix(in srgb, #ef4444 35%, transparent);
        transform: translateX(4px);
        box-shadow: 0 0 14px color-mix(in srgb, #ef4444 18%, transparent);
        color: #fca5a5;
      }
      .admin-logout-icon {
        width: 1.1rem;
        height: 1.1rem;
        stroke: currentColor;
        flex-shrink: 0;
      }
      .admin-logout-chevron {
        margin-left: auto;
        width: 0.9rem;
        height: 0.9rem;
        stroke: color-mix(in srgb, #ef4444 45%, transparent);
        transition: transform 180ms ease, stroke 180ms ease;
      }
      .admin-logout-btn:hover .admin-logout-chevron {
        transform: translateX(3px);
        stroke: #f87171;
      }
    </style>

    <main class="pt-24">
      <section class="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="admin-layout">

          <!-- ══ NEXT-LEVEL SIDEBAR ══ -->
          <aside class="admin-sidebar">
            <div class="admin-sidebar-body">

              <!-- User Card -->
              <div class="admin-user-card">
                <div class="admin-avatar">${escapeHtml(initials)}</div>
                <div class="admin-user-info">
                  <div class="admin-user-name">${escapeHtml(displayName)}</div>
                  <div class="admin-role-badge">
                    <span class="admin-role-dot"></span>
                    Administrator
                  </div>
                </div>
              </div>

              <!-- Group: Main -->
              <div class="admin-nav-group">Main</div>

              <a class="admin-nav-item active" href="#admin" data-admin-nav="overview">
                <svg class="admin-nav-icon" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1.5"/>
                  <rect x="14" y="3" width="7" height="7" rx="1.5"/>
                  <rect x="3" y="14" width="7" height="7" rx="1.5"/>
                  <rect x="14" y="14" width="7" height="7" rx="1.5"/>
                </svg>
                Overview
                <svg class="admin-nav-chevron" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>

              <a class="admin-nav-item" href="#admin" data-admin-nav="technicians">
                <svg class="admin-nav-icon" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                Technicians
                <svg class="admin-nav-chevron" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>

              <!-- Group: Management -->
              <div class="admin-nav-group">Management</div>

              <a class="admin-nav-item" href="#admin" data-admin-nav="resources">
                <svg class="admin-nav-icon" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
                Facilities
                <svg class="admin-nav-chevron" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>

              <a class="admin-nav-item" href="#admin" data-admin-nav="bookings">
                <svg class="admin-nav-icon" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                Bookings
                <svg class="admin-nav-chevron" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>

              <a class="admin-nav-item" href="#admin" data-admin-nav="tickets">
                <svg class="admin-nav-icon" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M15 5v2M15 11v2M15 17v2M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 1 2-2z"/>
                </svg>
                Tickets
                <svg class="admin-nav-chevron" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>

              <!-- Separator -->
              <div class="admin-sidebar-sep"></div>

              <!-- Logout -->
              <button id="admin-logout" class="admin-logout-btn" type="button">
                <svg class="admin-logout-icon" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Logout
                <svg class="admin-logout-chevron" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>

            </div>
          </aside>

          <!-- ══ MAIN CONTENT ══ -->
          <div class="glass shadow-soft rounded-3xl p-8 sm:p-10">
            <div id="admin-welcome" class="flex items-start justify-between gap-6 flex-wrap">
              <div>
                <div class="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Admin Dashboard</div>
                <h1 class="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">Welcome, ${escapeHtml(displayName)}</h1>
                <p class="mt-3 text-slate-300 leading-relaxed max-w-2xl">
                  Manage students, assets, bookings, and support tickets.
                </p>
              </div>
              <div class="flex gap-2">
                <a class="btn btn-outline" href="#dashboard">Student View</a>
                <button class="btn btn-primary" type="button" data-admin-open="resources">View Resources</button>
              </div>
            </div>

            <div id="admin-tab-overview" class="mt-10">
              <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div class="card p-5 ring-soft flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-300 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                  </div>
                  <div class="flex flex-col justify-center min-w-0">
                    <div id="admin-stat-total-resources" class="text-2xl font-black text-white leading-none tabular-nums tracking-tight" aria-live="polite">0</div>
                    <div class="mt-1 text-sm text-slate-300 truncate">Total Resources</div>
                  </div>
                </div>

                <div class="card p-5 ring-soft flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                  </div>
                  <div class="flex flex-col justify-center min-w-0">
                    <div id="admin-stat-available-now" class="text-2xl font-black text-white leading-none tabular-nums tracking-tight" aria-live="polite">0</div>
                    <div class="mt-1 text-sm text-slate-300 truncate">Available Now</div>
                  </div>
                </div>

                <div class="card p-5 ring-soft flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-300 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  </div>
                  <div class="flex flex-col justify-center min-w-0">
                    <div id="admin-stat-pending-bookings" class="text-2xl font-black text-white leading-none tabular-nums tracking-tight" aria-live="polite">0</div>
                    <div class="mt-1 text-sm text-slate-300 truncate">Pending Bookings</div>
                  </div>
                </div>

                <div class="card p-5 ring-soft flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-300 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/><path d="M6 9h12"/><path d="M6 15h12"/></svg>
                  </div>
                  <div class="flex flex-col justify-center min-w-0">
                    <div id="admin-stat-open-tickets" class="text-2xl font-black text-white leading-none tabular-nums tracking-tight" aria-live="polite">0</div>
                    <div class="mt-1 text-sm text-slate-300 truncate">Open Tickets</div>
                  </div>
                </div>
              </div>


              <div class="mt-8 grid gap-4 lg:grid-cols-2">
                ${panel(
                  'Quick actions',
                  `<div class="grid gap-3">
                    <button class="btn btn-outline w-full" type="button" data-admin-open="resources">Add / update facility</button>
                    <button class="btn btn-outline w-full" type="button" data-admin-open="bookings">View pending bookings</button>
                    <button class="btn btn-outline w-full" type="button" data-admin-open="tickets">Review new tickets</button>
                  </div>`
                )}
                ${panel(
                  'System status',
                  `<div class="grid gap-3 text-sm text-slate-300">
                    <div class="flex items-center justify-between card p-4 ring-soft"><span>API Base</span><span class="font-black text-slate-100">http://localhost:8080</span></div>
                    <div class="flex items-center justify-between card p-4 ring-soft"><span>Mode</span><span class="font-black text-slate-100">Admin</span></div>
                  </div>`
                )}
              </div>
            </div>

            <div id="admin-tab-resources" class="hidden"></div>

            <div id="admin-tab-bookings" class="hidden mt-10"></div>

            <div id="admin-tab-tickets" class="hidden mt-10"></div>

            <div id="admin-tab-technicians" class="hidden mt-10">
              <div class="grid gap-4 lg:grid-cols-2">
                ${panel(
                  'Add technician',
                  `
                    <form id="admin-tech-form" class="grid gap-3">
                      <div class="grid gap-2">
                        <label class="text-sm font-bold text-slate-200" for="tech-username">Username</label>
                        <input id="tech-username" name="username" class="input" placeholder="e.g., tech01" required />
                      </div>
                      <div class="grid gap-2">
                        <label class="text-sm font-bold text-slate-200" for="tech-email">Email</label>
                        <input id="tech-email" name="email" class="input" type="email" placeholder="e.g., tech01@campus.com" required />
                      </div>
                      <div class="grid gap-2">
                        <label class="text-sm font-bold text-slate-200" for="tech-password">Password</label>
                        <input id="tech-password" name="password" class="input" type="password" placeholder="Set a password" required />
                      </div>
                      <div id="admin-tech-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
                      <div id="admin-tech-success" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"></div>
                      <button id="admin-tech-submit" class="btn btn-primary" type="submit">Create technician</button>
                    </form>
                  `
                )}
                ${panel(
                  'Technicians',
                  `
                    <div class="flex items-center justify-between gap-3">
                      <div class="text-sm text-slate-300">Registered technician accounts</div>
                      <button id="admin-tech-refresh" class="btn btn-outline" type="button">Refresh</button>
                    </div>
                    <div id="admin-tech-list" class="mt-4 grid gap-2"></div>
                    <div id="admin-tech-empty" class="hidden mt-4 text-sm text-slate-300">No technicians found.</div>
                  `
                )}
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  `
}

function panel(title: string, innerHtml: string) {
  return `
    <div class="card p-6 ring-soft">
      <div class="text-sm font-black text-white">${title}</div>
      <div class="mt-4">${innerHtml}</div>
    </div>
  `
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function isAdminUser(auth: AuthResponse | null, usernameOrEmail?: string) {
  const username = (auth?.username || '').trim().toLowerCase()
  const email = (auth?.email || '').trim().toLowerCase()
  const input = (usernameOrEmail || '').trim().toLowerCase()

  return (
    auth?.role === 'ADMIN' ||
    username === 'admin' ||
    email === 'admin@campus.com' ||
    input === 'admin' ||
    input === 'admin@campus.com'
  )
}

type TechnicianUser = {
  id: number
  username: string
  email: string
}

export function initAdminDashboardPage() {
  const auth = loadAuth()
  const adminUserId = auth?.userId || null

  if (!adminUserId) return
  if (!(auth?.role === 'ADMIN' || isAdminUser(auth))) return

  const overview = document.getElementById('admin-tab-overview')
  const technicians = document.getElementById('admin-tab-technicians')
  const resources = document.getElementById('admin-tab-resources')
  const bookings = document.getElementById('admin-tab-bookings')
  const tickets = document.getElementById('admin-tab-tickets')

  const welcome = document.getElementById('admin-welcome')

  let resourcesInitialized = false
  const ensureResourcesInitialized = () => {
    if (resourcesInitialized) return
    if (!resources) return
    resources.innerHTML = createResourcesPage()
    initResourcesPage()
    resourcesInitialized = true
  }

  let bookingsInitialized = false
  const ensureBookingsInitialized = () => {
    if (bookingsInitialized) return
    if (!bookings) return
    bookings.innerHTML = createBookingsPage({ hideRequestForm: true })
    initBookingsPage({ hideRequestForm: true })
    bookingsInitialized = true
  }

  let ticketsInitialized = false
  const ensureTicketsInitialized = () => {
    if (ticketsInitialized) return
    if (!tickets) return
    tickets.innerHTML = createTicketsPage()
    initTicketsPage()
    ticketsInitialized = true
  }

  // ── Analytics stats ──
  type AdminResource = { status: 'ACTIVE' | 'OUT_OF_SERVICE' }
  type AdminBooking = { status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' }
  type AdminTicket = { status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REJECTED' }

  const statTotalResources = document.getElementById('admin-stat-total-resources')
  const statAvailableNow = document.getElementById('admin-stat-available-now')
  const statPendingBookings = document.getElementById('admin-stat-pending-bookings')
  const statOpenTickets = document.getElementById('admin-stat-open-tickets')

  const setStat = (el: HTMLElement | null, value: number) => {
    if (!el) return
    el.textContent = String(value)
  }

  const loadAdminStats = async () => {
    try {
      const adminQs = `admin=true&userId=${encodeURIComponent(String(adminUserId))}`
      const [resResources, resBookings, resTickets] = await Promise.all([
        getJson<AdminResource[]>('/resources'),
        getJson<AdminBooking[]>(`/bookings?${adminQs}`),
        getJson<AdminTicket[]>(`/maintenance-tickets?${adminQs}`),
      ])

      setStat(statTotalResources, resResources.length)
      setStat(statAvailableNow, resResources.filter((r) => r.status === 'ACTIVE').length)
      setStat(statPendingBookings, resBookings.filter((b) => b.status === 'PENDING').length)
      setStat(statOpenTickets, resTickets.filter((t) => t.status === 'OPEN').length)
    } catch {
      setStat(statTotalResources, 0)
      setStat(statAvailableNow, 0)
      setStat(statPendingBookings, 0)
      setStat(statOpenTickets, 0)
    }
  }

  // ── Sidebar nav active-state wiring ──
  const sidebarNavItems = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.admin-nav-item[data-admin-nav]')
  )
  const setSidebarActive = (nav: string) => {
    sidebarNavItems.forEach((el) => el.classList.toggle('active', el.dataset.adminNav === nav))
  }

  // ── Tab switching ──
  const tabButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('button[data-admin-tab]')
  )
  const setTab = (tab: 'overview' | 'technicians' | 'resources' | 'bookings' | 'tickets') => {
    overview?.classList.toggle('hidden', tab !== 'overview')
    technicians?.classList.toggle('hidden', tab !== 'technicians')
    resources?.classList.toggle('hidden', tab !== 'resources')
    bookings?.classList.toggle('hidden', tab !== 'bookings')
    tickets?.classList.toggle('hidden', tab !== 'tickets')

    // Only show the welcome header on the overview page.
    welcome?.classList.toggle('hidden', tab !== 'overview')

    setSidebarActive(tab)
    tabButtons.forEach((b) => {
      const isActive = b.dataset.adminTab === tab
      b.classList.toggle('btn-primary', isActive)
      b.classList.toggle('btn-outline', !isActive)
    })
  }

  tabButtons.forEach((b) => {
    b.addEventListener('click', () => {
      const tab = (b.dataset.adminTab || 'overview') as 'overview' | 'technicians' | 'resources' | 'bookings' | 'tickets'
      setTab(tab)
      if (tab === 'overview') void loadAdminStats()
      if (tab === 'technicians') void loadTechnicians()
      if (tab === 'resources') ensureResourcesInitialized()
      if (tab === 'bookings') ensureBookingsInitialized()
      if (tab === 'tickets') ensureTicketsInitialized()
    })
  })

  // Wire sidebar nav items to switch tabs
  sidebarNavItems.forEach((navEl) => {
    navEl.addEventListener('click', (e) => {
      const nav = navEl.dataset.adminNav as 'overview' | 'technicians' | 'resources' | 'bookings' | 'tickets' | undefined
      if (!nav) return
      if (nav === 'overview' || nav === 'technicians' || nav === 'resources' || nav === 'bookings' || nav === 'tickets') {
        e.preventDefault()
        setTab(nav)
        if (nav === 'overview') void loadAdminStats()
        if (nav === 'technicians') void loadTechnicians()
        if (nav === 'resources') ensureResourcesInitialized()
        if (nav === 'bookings') ensureBookingsInitialized()
        if (nav === 'tickets') ensureTicketsInitialized()
      }
    })
  })

  // Open facilities/resources tab without hash navigation
  document.querySelectorAll<HTMLElement>('[data-admin-open="resources"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault()
      setTab('resources')
      ensureResourcesInitialized()
    })
  })

  // Open bookings tab without hash navigation
  document.querySelectorAll<HTMLElement>('[data-admin-open="bookings"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault()
      setTab('bookings')
      ensureBookingsInitialized()
    })
  })

  // Open tickets tab without hash navigation
  document.querySelectorAll<HTMLElement>('[data-admin-open="tickets"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault()
      setTab('tickets')
      ensureTicketsInitialized()
    })
  })

  // ── Logout ──
  const logoutBtn = document.getElementById('admin-logout') as HTMLButtonElement | null
  logoutBtn?.addEventListener('click', () => {
    clearAuth()
    window.dispatchEvent(new Event('auth:changed'))
    window.location.hash = '#home'
  })

  // ── Technician CRUD ──
  const form = document.getElementById('admin-tech-form') as HTMLFormElement | null
  const errorEl = document.getElementById('admin-tech-error')
  const successEl = document.getElementById('admin-tech-success')
  const submitBtn = document.getElementById('admin-tech-submit') as HTMLButtonElement | null
  const refreshBtn = document.getElementById('admin-tech-refresh') as HTMLButtonElement | null
  const listEl = document.getElementById('admin-tech-list')
  const emptyEl = document.getElementById('admin-tech-empty')

  const showError = (msg: string) => {
    if (!errorEl) return
    successEl?.classList.add('hidden')
    errorEl.textContent = msg
    errorEl.classList.remove('hidden')
  }
  const showSuccess = (msg: string) => {
    if (!successEl) return
    errorEl?.classList.add('hidden')
    successEl.textContent = msg
    successEl.classList.remove('hidden')
  }
  const clearMessages = () => {
    errorEl?.classList.add('hidden')
    successEl?.classList.add('hidden')
    if (errorEl) errorEl.textContent = ''
    if (successEl) successEl.textContent = ''
  }

  const renderTechs = (items: TechnicianUser[]) => {
    if (!listEl || !emptyEl) return
    listEl.innerHTML = items
      .map(
        (u) =>
          `<div class="card p-4 ring-soft flex items-center justify-between gap-3">
            <div>
              <div class="text-sm font-black text-white">${escapeHtml(u.username || '')}</div>
              <div class="text-xs text-slate-400">${escapeHtml(u.email || '')}</div>
            </div>
            <div class="chip">TECHNICIAN</div>
          </div>`
      )
      .join('')
    emptyEl.classList.toggle('hidden', items.length !== 0)
  }

  const loadTechnicians = async () => {
    clearMessages()
    try {
      const items = await getJson<TechnicianUser[]>(
        `/admin/technicians?adminUserId=${adminUserId}`
      )
      renderTechs(items)
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to load technicians')
      renderTechs([])
    }
  }

  refreshBtn?.addEventListener('click', () => void loadTechnicians())

  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    clearMessages()

    const fd = new FormData(form)
    const username = String(fd.get('username') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const password = String(fd.get('password') || '')

    if (!username || !email || !password) {
      showError('Please fill in all fields.')
      return
    }

    if (submitBtn) {
      submitBtn.disabled = true
      submitBtn.textContent = 'Creating…'
    }

    try {
      await postJson(`/admin/technicians?adminUserId=${adminUserId}`, { username, email, password })
      showSuccess('Technician created successfully.')
      form.reset()
      await loadTechnicians()
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to create technician')
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false
        submitBtn.textContent = 'Create technician'
      }
    }
  })

  setTab('overview')
  void loadAdminStats()
}
