import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8081/api/tickets' })

export interface CommentResponse {
  id: number
  userId: number
  content: string
  createdAt: string
}

export interface TicketHistoryResponse {
  oldStatus: string
  newStatus: string
  changedBy: number
  changedAt: string
}

export interface TicketResponse {
  id: number
  resourceId: number
  category: string
  description: string
  priority: string
  status: string
  assignedTo: number | null
  contactDetails: string
  createdAt: string
  updatedAt: string
  imageUrls: string[]
  comments: CommentResponse[]
  history: TicketHistoryResponse[]
}

export const createTicket = async (
  ticketData: Record<string, unknown>,
  images: File[]
): Promise<TicketResponse> => {
  const formData = new FormData()
  formData.append('ticket', new Blob([JSON.stringify(ticketData)], { type: 'application/json' }))
  images.slice(0, 3).forEach((file) => formData.append('images', file))
  const res = await api.post('/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  return res.data
}

export const getTickets = async (): Promise<TicketResponse[]> => {
  const res = await api.get('/')
  return res.data
}

export const getTicketById = async (id: number): Promise<TicketResponse> => {
  const res = await api.get(`/${id}`)
  return res.data
}

export const updateTicketStatus = async (
  id: number,
  newStatus: string,
  userId: number
): Promise<TicketResponse> => {
  const res = await api.put(`/${id}/status`, { newStatus, changedByUserId: userId })
  return res.data
}

export const addComment = async (
  ticketId: number,
  userId: number,
  content: string
): Promise<CommentResponse> => {
  const res = await api.post(`/${ticketId}/comments`, { userId, content })
  return res.data
}

export const updateComment = async (
  ticketId: number,
  commentId: number,
  userId: number,
  content: string
): Promise<CommentResponse> => {
  const res = await api.put(`/${ticketId}/comments/${commentId}`, { userId, content })
  return res.data
}

export const deleteComment = async (ticketId: number, commentId: number): Promise<void> => {
  await api.delete(`/${ticketId}/comments/${commentId}`)
}
