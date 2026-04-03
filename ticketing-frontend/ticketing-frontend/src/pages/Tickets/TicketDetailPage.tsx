import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  getTicketById,
  updateTicketStatus,
  TicketResponse,
} from '../../services/api/ticketService'
import TicketTimeline from '../../components/Tickets/TicketTimeline'
import CommentSection from '../../components/Tickets/CommentSection'
import {
  TICKET_STATUS,
  STATUS_LABELS,
  STATUS_COLORS,
  STATUS_BG,
  PRIORITY_EMOJI,
  PRIORITY_LABELS,
  TicketStatusType,
  TicketPriorityType,
} from '../../constants/ticketConstants'

const CURRENT_USER_ID = 1

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [ticket, setTicket] = useState<TicketResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  const fetchTicket = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const data = await getTicketById(Number(id))
      setTicket(data)
    } catch {
      setError('Ticket not found or failed to load.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchTicket() }, [fetchTicket])

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!ticket) return
    setStatusUpdating(true)
    try {
      const updated = await updateTicketStatus(ticket.id, e.target.value, CURRENT_USER_ID)
      setTicket(updated)
    } catch {
      setError('Failed to update status.')
    } finally {
      setStatusUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="flex flex-col items-center gap-4">
          <div
            className="h-14 w-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}
          >
            <i className="fa-solid fa-spinner fa-spin text-xl" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>Loading ticket…</div>
        </div>
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="h-16 w-16 rounded-3xl flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.1)' }}>
            <i className="fa-solid fa-triangle-exclamation text-2xl" style={{ color: '#f87171' }} />
          </div>
          <div>
            <div className="font-black text-lg" style={{ color: 'var(--text)' }}>{error || 'Ticket not found'}</div>
            <Link to="/tickets" className="btn btn-outline mt-4">
              <i className="fa-solid fa-arrow-left" /> Back to Tickets
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
          onClick={() => setLightboxUrl(null)}
        >
          <img src={lightboxUrl} alt="" className="max-h-[90vh] max-w-full rounded-2xl shadow-soft" />
        </div>
      )}

      <div
        className="border-b"
        style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Link
                to="/tickets"
                className="btn btn-outline text-xs px-3 py-2"
              >
                <i className="fa-solid fa-arrow-left" />
              </Link>
              <div
                className="flex items-center gap-2 text-xs font-black uppercase tracking-widest"
                style={{ color: 'var(--muted)' }}
              >
                Tickets
                <i className="fa-solid fa-chevron-right text-[10px]" />
                <span style={{ color: 'var(--text)' }}>#{ticket.id}</span>
              </div>
              <span
                className="chip"
                style={{
                  background: STATUS_BG[ticket.status as TicketStatusType],
                  color: STATUS_COLORS[ticket.status as TicketStatusType],
                  border: `1px solid ${STATUS_COLORS[ticket.status as TicketStatusType]}35`,
                }}
              >
                {STATUS_LABELS[ticket.status as TicketStatusType] ?? ticket.status}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <select
                  className="select text-sm pr-8 font-black"
                  value={ticket.status}
                  onChange={handleStatusChange}
                  disabled={statusUpdating}
                  style={{ minWidth: '150px' }}
                >
                  {Object.values(TICKET_STATUS).map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s as TicketStatusType]}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }}>
                  {statusUpdating
                    ? <i className="fa-solid fa-spinner fa-spin text-xs" />
                    : <i className="fa-solid fa-chevron-down text-xs" />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl p-6 sm:p-8 shadow-soft animate-fade-in" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{PRIORITY_EMOJI[ticket.priority as TicketPriorityType]}</span>
                    <h1 className="text-2xl font-black" style={{ color: 'var(--text)' }}>
                      {ticket.category}
                    </h1>
                  </div>
                  <div className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                    {PRIORITY_LABELS[ticket.priority as TicketPriorityType]} Priority • Resource {ticket.resourceId}
                  </div>
                </div>
              </div>

              <div className="space-y-1 mb-6">
                <div className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Description</div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                  {ticket.description}
                </p>
              </div>

              {ticket.contactDetails && (
                <div
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm"
                  style={{ background: 'color-mix(in srgb, var(--text) 4%, transparent)', border: '1px solid var(--border)' }}
                >
                  <i className="fa-solid fa-phone text-xs" style={{ color: 'var(--accent)' }} />
                  <span style={{ color: 'var(--muted)' }}>Contact:</span>
                  <span className="font-semibold" style={{ color: 'var(--text)' }}>{ticket.contactDetails}</span>
                </div>
              )}

              {ticket.imageUrls && ticket.imageUrls.length > 0 && (
                <div className="mt-6">
                  <div className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: 'var(--muted)' }}>
                    Attachments ({ticket.imageUrls.length})
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {ticket.imageUrls.slice(0, 3).map((url, i) => (
                      <button
                        key={i}
                        onClick={() => setLightboxUrl(url)}
                        className="group relative aspect-square rounded-2xl overflow-hidden"
                        style={{ border: '1px solid var(--border)' }}
                      >
                        <img
                          src={url}
                          alt={`Attachment ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'rgba(0,0,0,0.4)' }}>
                          <i className="fa-solid fa-expand text-white" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-3xl p-6 sm:p-8 shadow-soft animate-fade-in" style={{ background: 'var(--card)', border: '1px solid var(--border)', animationDelay: '80ms' }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}>
                  <i className="fa-regular fa-comment text-sm" style={{ color: 'var(--accent)' }} />
                </div>
                <div className="font-black text-lg" style={{ color: 'var(--text)' }}>
                  Comments <span className="text-base" style={{ color: 'var(--muted)' }}>({ticket.comments?.length ?? 0})</span>
                </div>
              </div>
              <CommentSection
                ticketId={ticket.id}
                comments={ticket.comments ?? []}
                currentUserId={CURRENT_USER_ID}
                refreshTicket={fetchTicket}
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl p-6 shadow-soft animate-fade-in" style={{ background: 'var(--card)', border: '1px solid var(--border)', animationDelay: '40ms' }}>
              <div className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--muted)' }}>
                Details
              </div>
              <div className="space-y-4">
                {[
                  { icon: 'fa-hashtag', label: 'Ticket ID', value: `#${ticket.id}` },
                  { icon: 'fa-building-columns', label: 'Resource', value: `#${ticket.resourceId}` },
                  { icon: 'fa-user-wrench', label: 'Assigned To', value: ticket.assignedTo ? `User #${ticket.assignedTo}` : 'Unassigned' },
                  { icon: 'fa-calendar-plus', label: 'Created', value: formatDate(ticket.createdAt) },
                  { icon: 'fa-calendar-check', label: 'Updated', value: formatDate(ticket.updatedAt) },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: 'color-mix(in srgb, var(--text) 5%, transparent)' }}>
                      <i className={`fa-solid ${item.icon} text-xs`} style={{ color: 'var(--muted)' }} />
                    </div>
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-widest" style={{ color: 'var(--muted)' }}>{item.label}</div>
                      <div className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text)' }}>{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl p-6 shadow-soft animate-fade-in" style={{ background: 'var(--card)', border: '1px solid var(--border)', animationDelay: '120ms' }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: 'color-mix(in srgb, #6366f1 12%, transparent)' }}>
                  <i className="fa-solid fa-timeline text-sm" style={{ color: '#6366f1' }} />
                </div>
                <div className="font-black" style={{ color: 'var(--text)' }}>
                  History <span className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>({ticket.history?.length ?? 0})</span>
                </div>
              </div>
              <TicketTimeline history={ticket.history ?? []} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
