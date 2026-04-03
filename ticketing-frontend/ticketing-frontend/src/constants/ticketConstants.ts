export const TICKET_STATUS = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  REJECTED: 'REJECTED',
} as const

export const TICKET_PRIORITY = {
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
} as const

export type TicketStatusType = (typeof TICKET_STATUS)[keyof typeof TICKET_STATUS]
export type TicketPriorityType = (typeof TICKET_PRIORITY)[keyof typeof TICKET_PRIORITY]

export const STATUS_LABELS: Record<TicketStatusType, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  REJECTED: 'Rejected',
}

export const STATUS_COLORS: Record<TicketStatusType, string> = {
  OPEN: '#6366f1',
  IN_PROGRESS: '#f59e0b',
  RESOLVED: '#10b981',
  CLOSED: '#64748b',
  REJECTED: '#ef4444',
}

export const STATUS_BG: Record<TicketStatusType, string> = {
  OPEN: 'rgba(99,102,241,0.12)',
  IN_PROGRESS: 'rgba(245,158,11,0.12)',
  RESOLVED: 'rgba(16,185,129,0.12)',
  CLOSED: 'rgba(100,116,139,0.12)',
  REJECTED: 'rgba(239,68,68,0.12)',
}

export const PRIORITY_EMOJI: Record<TicketPriorityType, string> = {
  HIGH: '🔴',
  MEDIUM: '🟡',
  LOW: '🟢',
}

export const PRIORITY_LABELS: Record<TicketPriorityType, string> = {
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
}
