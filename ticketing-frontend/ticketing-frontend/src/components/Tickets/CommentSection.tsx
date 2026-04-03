import { useState } from 'react'
import { CommentResponse } from '../../services/api/ticketService'
import * as ticketService from '../../services/api/ticketService'

interface Props {
  ticketId: number
  comments: CommentResponse[]
  currentUserId: number
  refreshTicket: () => void
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function CommentSection({ ticketId, comments, currentUserId, refreshTicket }: Props) {
  const [newContent, setNewContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState('')
  const [error, setError] = useState('')

  const handlePost = async () => {
    if (!newContent.trim()) return
    setPosting(true)
    setError('')
    try {
      await ticketService.addComment(ticketId, currentUserId, newContent.trim())
      setNewContent('')
      refreshTicket()
    } catch {
      setError('Failed to post comment.')
    } finally {
      setPosting(false)
    }
  }

  const handleEdit = (comment: CommentResponse) => {
    setEditingId(comment.id)
    setEditContent(comment.content)
  }

  const handleEditSave = async (commentId: number) => {
    if (!editContent.trim()) return
    try {
      await ticketService.updateComment(ticketId, commentId, currentUserId, editContent.trim())
      setEditingId(null)
      refreshTicket()
    } catch {
      setError('Failed to update comment.')
    }
  }

  const handleDelete = async (commentId: number) => {
    if (!confirm('Delete this comment?')) return
    try {
      await ticketService.deleteComment(ticketId, commentId)
      refreshTicket()
    } catch {
      setError('Failed to delete comment.')
    }
  }

  return (
    <div className="space-y-4">
      {comments && comments.length > 0 ? (
        <div className="space-y-3">
          {comments.map((c, i) => (
            <div
              key={c.id}
              className="rounded-2xl p-4 animate-fade-in"
              style={{
                background: 'color-mix(in srgb, var(--text) 4%, transparent)',
                border: '1px solid var(--border)',
                animationDelay: `${i * 50}ms`,
              }}
            >
              {editingId === c.id ? (
                <div className="space-y-3">
                  <textarea
                    className="textarea text-sm"
                    rows={3}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button className="btn btn-primary text-xs px-4 py-2" onClick={() => handleEditSave(c.id)}>
                      <i className="fa-solid fa-check" /> Save
                    </button>
                    <button className="btn btn-outline text-xs px-4 py-2" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="h-8 w-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0"
                        style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }}
                      >
                        U{c.userId}
                      </div>
                      <div>
                        <div className="text-xs font-black" style={{ color: 'var(--text)' }}>
                          User #{c.userId}
                          {c.userId === currentUserId && (
                            <span
                              className="ml-2 text-[10px] px-1.5 py-0.5 rounded-md font-black uppercase tracking-widest"
                              style={{ background: 'color-mix(in srgb, var(--accent) 15%, transparent)', color: 'var(--accent)' }}
                            >
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                          {formatDate(c.createdAt)}
                        </div>
                      </div>
                    </div>
                    {c.userId === currentUserId && (
                      <div className="flex gap-1 shrink-0">
                        <button className="btn btn-ghost text-xs px-2 py-1.5" onClick={() => handleEdit(c)}>
                          <i className="fa-solid fa-pen-to-square" />
                        </button>
                        <button className="btn btn-danger text-xs px-2 py-1.5" onClick={() => handleDelete(c.id)}>
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                    {c.content}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div
          className="rounded-2xl px-5 py-4 text-sm flex items-center gap-3"
          style={{ background: 'color-mix(in srgb, var(--text) 4%, transparent)', border: '1px solid var(--border)', color: 'var(--muted)' }}
        >
          <i className="fa-regular fa-comment" />
          No comments yet. Be the first to comment.
        </div>
      )}

      {error && (
        <div
          className="text-sm flex items-center gap-2 px-4 py-3 rounded-2xl"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
        >
          <i className="fa-solid fa-circle-exclamation" /> {error}
        </div>
      )}

      <div
        className="rounded-2xl p-4 space-y-3"
        style={{ background: 'color-mix(in srgb, var(--accent) 5%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 20%, var(--border))' }}
      >
        <textarea
          className="textarea text-sm"
          rows={3}
          placeholder="Write a comment…"
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
        />
        <div className="flex justify-end">
          <button
            className="btn btn-primary"
            onClick={handlePost}
            disabled={posting || !newContent.trim()}
          >
            {posting ? (
              <><i className="fa-solid fa-spinner fa-spin" /> Posting…</>
            ) : (
              <><i className="fa-solid fa-paper-plane" /> Post Comment</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
