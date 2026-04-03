import { useState, useEffect, useCallback } from 'react'
import { getTickets, TicketResponse } from '../../services/api/ticketService'
import TicketCreateForm from '../../components/Tickets/TicketCreateForm'
import TicketList from '../../components/Tickets/TicketList'
import {
  TICKET_STATUS,
  TICKET_PRIORITY,
  STATUS_LABELS,
  PRIORITY_LABELS,
  PRIORITY_EMOJI,
  TicketStatusType,
  TicketPriorityType,
} from '../../constants/ticketConstants'

export default function TicketsPage() {
  const [tickets, setTickets] = useState<TicketResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [filterPriority, setFilterPriority] = useState('ALL')

  const fetchTickets = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getTickets()
      setTickets(data)
    } catch {
      setError('Failed to load tickets. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTickets() }, [fetchTickets])

  const handleSuccess = () => {
    setShowForm(false)
    fetchTickets()
  }

  const filtered = tickets.filter((t) => {
    const matchesSearch =
      !search ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      String(t.id).includes(search)
    const matchesStatus = filterStatus === 'ALL' || t.status === filterStatus
    const matchesPriority = filterPriority === 'ALL' || t.priority === filterPriority
    return matchesSearch && matchesStatus && matchesPriority
  })

  const counts = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === TICKET_STATUS.OPEN).length,
    inProgress: tickets.filter((t) => t.status === TICKET_STATUS.IN_PROGRESS).length,
    resolved: tickets.filter((t) => t.status === TICKET_STATUS.RESOLVED).length,
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="relative overflow-hidden" style={{ background: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
        <div className="absolute inset-0 bg-dot-grid opacity-40" />
        <div className="absolute -top-16 -left-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl animate-float" />
        <div className="absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-sky-500/8 blur-3xl animate-float-slow" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black uppercase tracking-widest mb-4"
                style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)', color: 'var(--accent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)' }}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Maintenance & Incidents
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: 'var(--text)' }}>
                Ticket Dashboard
              </h1>
              <p className="mt-2 text-base" style={{ color: 'var(--muted)' }}>
                Track and manage campus maintenance requests
              </p>
            </div>
            <button
              className="btn btn-primary gap-3 self-start sm:self-auto"
              onClick={() => setShowForm((v) => !v)}
            >
              <i className={`fa-solid ${showForm ? 'fa-xmark' : 'fa-plus'}`} />
              {showForm ? 'Cancel' : 'Report Incident'}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total', value: counts.total, icon: 'fa-ticket', color: 'var(--accent)' },
              { label: 'Open', value: counts.open, icon: 'fa-circle-dot', color: '#6366f1' },
              { label: 'In Progress', value: counts.inProgress, icon: 'fa-spinner', color: '#f59e0b' },
              { label: 'Resolved', value: counts.resolved, icon: 'fa-circle-check', color: '#10b981' },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl p-4 ring-soft"
                style={{ background: 'color-mix(in srgb, var(--text) 3%, transparent)', border: '1px solid var(--border)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                    {s.label}
                  </div>
                  <i className={`fa-solid ${s.icon} text-xs`} style={{ color: s.color }} />
                </div>
                <div className="mt-2 text-2xl font-black" style={{ color: 'var(--text)' }}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {showForm && (
          <div
            className="rounded-3xl p-6 sm:p-8 shadow-soft animate-fade-in"
            style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div
                className="h-10 w-10 rounded-2xl flex items-center justify-center"
                style={{ background: 'color-mix(in srgb, var(--accent) 15%, transparent)' }}
              >
                <i className="fa-solid fa-plus" style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <div className="font-black text-lg" style={{ color: 'var(--text)' }}>
                  Report Incident
                </div>
                <div className="text-sm" style={{ color: 'var(--muted)' }}>
                  Fill in the details below
                </div>
              </div>
            </div>
            <TicketCreateForm onSuccess={handleSuccess} onCancel={() => setShowForm(false)} />
          </div>
        )}

        <div
          className="rounded-3xl p-4 sm:p-5"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div
              className="flex flex-1 items-center gap-3 rounded-2xl px-4 py-3"
              style={{ background: 'color-mix(in srgb, var(--text) 4%, transparent)', border: '1px solid var(--border)' }}
            >
              <i className="fa-solid fa-magnifying-glass text-sm" style={{ color: 'var(--muted)' }} />
              <input
                className="flex-1 bg-transparent outline-none text-sm"
                style={{ color: 'var(--text)' }}
                placeholder="Search by category, description, or ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <select
                  className="select text-sm pr-8"
                  style={{ minWidth: '130px' }}
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="ALL">All Status</option>
                  {Object.values(TICKET_STATUS).map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s as TicketStatusType]}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }}>
                  <i className="fa-solid fa-chevron-down text-xs" />
                </div>
              </div>
              <div className="relative">
                <select
                  className="select text-sm pr-8"
                  style={{ minWidth: '130px' }}
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <option value="ALL">All Priority</option>
                  {Object.values(TICKET_PRIORITY).map((p) => (
                    <option key={p} value={p}>{PRIORITY_EMOJI[p as TicketPriorityType]} {PRIORITY_LABELS[p as TicketPriorityType]}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }}>
                  <i className="fa-solid fa-chevron-down text-xs" />
                </div>
              </div>
            </div>
          </div>
          {(search || filterStatus !== 'ALL' || filterPriority !== 'ALL') && (
            <div className="mt-3 flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
              <span>{filtered.length} of {tickets.length} tickets</span>
              <button
                className="btn btn-ghost text-xs px-3 py-1.5"
                onClick={() => { setSearch(''); setFilterStatus('ALL'); setFilterPriority('ALL') }}
              >
                <i className="fa-solid fa-xmark" /> Clear filters
              </button>
            </div>
          )}
        </div>

        {error && (
          <div
            className="flex items-center gap-3 rounded-2xl px-5 py-4 text-sm font-semibold"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
          >
            <i className="fa-solid fa-triangle-exclamation" /> {error}
            <button className="ml-auto btn btn-ghost text-xs" onClick={fetchTickets}>
              <i className="fa-solid fa-rotate-right" /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="rounded-3xl h-44"
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  animation: `pulse 1.5s ease-in-out ${i * 100}ms infinite`,
                }}
              />
            ))}
          </div>
        ) : (
          <TicketList tickets={filtered} />
        )}
      </div>
    </div>
  )
}
