import { Link } from 'react-router-dom'
import { TicketResponse } from '../../services/api/ticketService'
import {
  PRIORITY_EMOJI,
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_COLORS,
  STATUS_BG,
  TicketStatusType,
  TicketPriorityType,
} from '../../constants/ticketConstants'

interface Props {
  tickets: TicketResponse[]
}

export default function TicketList({ tickets }: Props) {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-5 animate-fade-in">
        <div
          className="h-20 w-20 rounded-3xl flex items-center justify-center"
          style={{ background: 'color-mix(in srgb, var(--accent) 10%, transparent)' }}
        >
          <i className="fa-solid fa-ticket text-3xl" style={{ color: 'var(--accent)' }} />
        </div>
        <div className="text-center">
          <div className="text-lg font-black" style={{ color: 'var(--text)' }}>
            No tickets yet
          </div>
          <div className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Report an incident to get started
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tickets.map((ticket, i) => (
        <Link
          key={ticket.id}
          to={`/tickets/${ticket.id}`}
          className="card hover-card block p-5 group"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="chip"
                  style={{
                    background: STATUS_BG[ticket.status as TicketStatusType],
                    color: STATUS_COLORS[ticket.status as TicketStatusType],
                    border: `1px solid ${STATUS_COLORS[ticket.status as TicketStatusType]}30`,
                  }}
                >
                  {STATUS_LABELS[ticket.status as TicketStatusType] ?? ticket.status}
                </span>
                <span className="text-xs font-black" style={{ color: 'var(--muted)' }}>
                  #{ticket.id}
                </span>
              </div>
              <div className="mt-3 font-black text-base leading-snug truncate" style={{ color: 'var(--text)' }}>
                {ticket.category}
              </div>
              <div
                className="mt-1 text-sm line-clamp-2 leading-relaxed"
                style={{ color: 'var(--muted)' }}
              >
                {ticket.description}
              </div>
            </div>
            <div className="shrink-0 text-xl" title={PRIORITY_LABELS[ticket.priority as TicketPriorityType]}>
              {PRIORITY_EMOJI[ticket.priority as TicketPriorityType]}
            </div>
          </div>

          <div
            className="mt-4 pt-4 flex items-center justify-between text-xs font-semibold"
            style={{ borderTop: '1px solid var(--border)', color: 'var(--muted)' }}
          >
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-building-columns" />
              Resource {ticket.resourceId}
            </div>
            <div className="flex items-center gap-2">
              {ticket.imageUrls?.length > 0 && (
                <span className="flex items-center gap-1">
                  <i className="fa-solid fa-image" />
                  {ticket.imageUrls.length}
                </span>
              )}
              {ticket.comments?.length > 0 && (
                <span className="flex items-center gap-1">
                  <i className="fa-solid fa-comment" />
                  {ticket.comments.length}
                </span>
              )}
              <i
                className="fa-solid fa-arrow-right opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: 'var(--accent)' }}
              />
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
