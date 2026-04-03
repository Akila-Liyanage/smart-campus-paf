import { TicketHistoryResponse } from '../../services/api/ticketService'
import { STATUS_COLORS, STATUS_LABELS, TicketStatusType } from '../../constants/ticketConstants'

interface Props {
  history: TicketHistoryResponse[]
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TicketTimeline({ history }: Props) {
  if (!history || history.length === 0) {
    return (
      <div
        className="rounded-2xl px-5 py-4 text-sm flex items-center gap-3"
        style={{ background: 'color-mix(in srgb, var(--text) 4%, transparent)', border: '1px solid var(--border)', color: 'var(--muted)' }}
      >
        <i className="fa-solid fa-clock-rotate-left" />
        No status changes recorded yet.
      </div>
    )
  }

  return (
    <div className="relative space-y-0">
      <div
        className="absolute left-5 top-5 bottom-5 w-px"
        style={{ background: 'var(--border)' }}
      />
      {history.map((entry, i) => (
        <div key={i} className="relative flex gap-5 pb-6 last:pb-0 animate-slide-in" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="relative z-10 shrink-0">
            <div
              className="h-10 w-10 rounded-2xl flex items-center justify-center"
              style={{
                background: `color-mix(in srgb, ${STATUS_COLORS[entry.newStatus as TicketStatusType] ?? 'var(--accent)'} 15%, transparent)`,
                border: `1px solid ${STATUS_COLORS[entry.newStatus as TicketStatusType] ?? 'var(--accent)'}40`,
              }}
            >
              <i
                className="fa-solid fa-arrow-right-arrow-left text-xs"
                style={{ color: STATUS_COLORS[entry.newStatus as TicketStatusType] ?? 'var(--accent)' }}
              />
            </div>
          </div>

          <div className="flex-1 pt-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-black uppercase tracking-widest px-2.5 py-1 rounded-lg"
                style={{
                  background: `color-mix(in srgb, ${STATUS_COLORS[(entry.oldStatus as TicketStatusType)] ?? 'var(--muted)'} 12%, transparent)`,
                  color: STATUS_COLORS[(entry.oldStatus as TicketStatusType)] ?? 'var(--muted)',
                }}
              >
                {STATUS_LABELS[entry.oldStatus as TicketStatusType] ?? entry.oldStatus}
              </span>
              <i className="fa-solid fa-arrow-right text-xs" style={{ color: 'var(--muted)' }} />
              <span
                className="text-xs font-black uppercase tracking-widest px-2.5 py-1 rounded-lg"
                style={{
                  background: `color-mix(in srgb, ${STATUS_COLORS[entry.newStatus as TicketStatusType] ?? 'var(--accent)'} 12%, transparent)`,
                  color: STATUS_COLORS[entry.newStatus as TicketStatusType] ?? 'var(--accent)',
                }}
              >
                {STATUS_LABELS[entry.newStatus as TicketStatusType] ?? entry.newStatus}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-xs" style={{ color: 'var(--muted)' }}>
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-user-circle" />
                User #{entry.changedBy}
              </span>
              <span>•</span>
              <span>{formatDate(entry.changedAt)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
