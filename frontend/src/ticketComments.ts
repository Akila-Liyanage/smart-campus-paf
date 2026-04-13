import { deleteJson, getJson, postJson, putJson } from './api'

export type TicketCommentResponse = {
  id: number
  ticketId: number
  authorId: number
  authorName: string | null
  authorEmail: string | null
  body: string
  createdAt: string | null
  updatedAt: string | null
}

export function renderCommentsShell(ticketId: number) {
  return `
    <div class="mt-4 rounded-2xl bg-white/5 border border-white/10 px-4 py-4">
      <div class="flex items-center justify-between gap-3">
        <div class="text-xs font-black text-slate-300">Comments</div>
        <button class="btn btn-outline" type="button" data-comment-action="refresh" data-ticket-id="${ticketId}">Refresh</button>
      </div>
      <div data-comments-error-for="${ticketId}" class="hidden mt-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"></div>
      <div data-comments-list-for="${ticketId}" class="mt-3 grid gap-2"></div>
      <div class="mt-3 grid gap-2">
        <textarea class="input" rows="2" data-comment-new-for="${ticketId}" placeholder="Add a comment..."></textarea>
        <div class="flex justify-end">
          <button class="btn btn-primary" type="button" data-comment-action="create" data-ticket-id="${ticketId}">Post comment</button>
        </div>
      </div>
    </div>
  `
}

export function initTicketComments(
  root: HTMLElement,
  ticketIds: number[],
  userId: number,
  isAdmin: boolean,
  showError: (msg: string) => void
) {
  if (!root || !ticketIds.length) return

  const alreadyWired = root.dataset.commentsWired === '1'
  if (!alreadyWired) root.dataset.commentsWired = '1'

  const setLocalError = (ticketId: number, msg: string) => {
    const el = root.querySelector<HTMLElement>(`[data-comments-error-for="${ticketId}"]`)
    if (!el) {
      showError(msg)
      return
    }
    el.textContent = msg
    el.classList.remove('hidden')
  }

  const clearLocalError = (ticketId: number) => {
    const el = root.querySelector<HTMLElement>(`[data-comments-error-for="${ticketId}"]`)
    if (!el) return
    el.textContent = ''
    el.classList.add('hidden')
  }

  const renderList = (ticketId: number, comments: TicketCommentResponse[]) => {
    const listEl = root.querySelector<HTMLElement>(`[data-comments-list-for="${ticketId}"]`)
    if (!listEl) return

    listEl.innerHTML = comments
      .map((c) => renderComment(ticketId, c, userId, isAdmin))
      .join('')
  }

  const loadForTicket = async (ticketId: number) => {
    clearLocalError(ticketId)
    try {
      const items = await getJson<TicketCommentResponse[]>(`/maintenance-tickets/${ticketId}/comments?userId=${userId}`)
      renderList(ticketId, items)
    } catch (e) {
      setLocalError(ticketId, e instanceof Error ? e.message : 'Failed to load comments')
      renderList(ticketId, [])
    }
  }

  // Initial load
  void Promise.all(ticketIds.map((id) => loadForTicket(id)))

  if (alreadyWired) return

  root.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('button[data-comment-action]')
    if (!btn) return

    const ticketId = Number(btn.dataset.ticketId || '')
    if (!ticketId) return

    const action = String(btn.dataset.commentAction || '')

    if (action === 'refresh') {
      void loadForTicket(ticketId)
      return
    }

    if (action === 'create') {
      const textarea = root.querySelector<HTMLTextAreaElement>(`textarea[data-comment-new-for="${ticketId}"]`)
      const body = (textarea?.value || '').trim()
      if (!body) {
        setLocalError(ticketId, 'Comment body is required.')
        return
      }

      btn.disabled = true
      try {
        await postJson(`/maintenance-tickets/${ticketId}/comments?userId=${userId}`, { body })
        if (textarea) textarea.value = ''
        await loadForTicket(ticketId)
      } catch (err) {
        setLocalError(ticketId, err instanceof Error ? err.message : 'Failed to post comment')
      } finally {
        btn.disabled = false
      }
      return
    }

    const commentId = Number(btn.dataset.commentId || '')
    if (!commentId) return

    if (action === 'edit') {
      const wrap = root.querySelector<HTMLElement>(`[data-comment-wrap="${commentId}"]`)
      wrap?.classList.add('hidden')
      const edit = root.querySelector<HTMLElement>(`[data-comment-edit="${commentId}"]`)
      edit?.classList.remove('hidden')

      const textarea = root.querySelector<HTMLTextAreaElement>(`textarea[data-comment-edit-input=\"${commentId}\"]`)
      if (textarea && !textarea.value) {
        const raw = textarea.dataset.commentBody
        textarea.value = raw ? String(raw) : ''
      }
      return
    }

    if (action === 'cancel') {
      const wrap = root.querySelector<HTMLElement>(`[data-comment-wrap="${commentId}"]`)
      wrap?.classList.remove('hidden')
      const edit = root.querySelector<HTMLElement>(`[data-comment-edit="${commentId}"]`)
      edit?.classList.add('hidden')
      return
    }

    if (action === 'save') {
      const textarea = root.querySelector<HTMLTextAreaElement>(`textarea[data-comment-edit-input="${commentId}"]`)
      const body = (textarea?.value || '').trim()
      if (!body) {
        setLocalError(ticketId, 'Comment body is required.')
        return
      }

      btn.disabled = true
      try {
        await putJson(`/maintenance-tickets/${ticketId}/comments/${commentId}?userId=${userId}`, { body })
        await loadForTicket(ticketId)
      } catch (err) {
        setLocalError(ticketId, err instanceof Error ? err.message : 'Failed to update comment')
      } finally {
        btn.disabled = false
      }
      return
    }

    if (action === 'delete') {
      btn.disabled = true
      try {
        await deleteJson(`/maintenance-tickets/${ticketId}/comments/${commentId}?userId=${userId}`)
        await loadForTicket(ticketId)
      } catch (err) {
        setLocalError(ticketId, err instanceof Error ? err.message : 'Failed to delete comment')
      } finally {
        btn.disabled = false
      }
    }
  })
}

function renderComment(ticketId: number, c: TicketCommentResponse, currentUserId: number, isAdmin: boolean) {
  const authorLabel = (c.authorName || c.authorEmail || `User ${c.authorId}`).trim()
  const canManage = isAdmin || c.authorId === currentUserId

  const actions = canManage
    ? `
      <div class="flex gap-2">
        <button class="btn btn-outline" type="button" data-comment-action="edit" data-ticket-id="${ticketId}" data-comment-id="${c.id}">Edit</button>
        <button class="btn btn-outline" type="button" data-comment-action="delete" data-ticket-id="${ticketId}" data-comment-id="${c.id}">Delete</button>
      </div>
    `
    : ''

  return `
    <div class="card p-4 ring-soft">
      <div class="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div class="text-xs text-slate-400">${escapeHtml(authorLabel)}</div>
          <div data-comment-wrap="${c.id}" class="mt-1 text-sm text-slate-200 whitespace-pre-wrap">${escapeHtml(c.body)}</div>
        </div>
        ${actions}
      </div>

      <div data-comment-edit="${c.id}" class="hidden mt-3 grid gap-2">
        <textarea class="input" rows="2" data-comment-edit-input="${c.id}" data-comment-body="${escapeAttr(c.body)}"></textarea>
        <div class="flex justify-end gap-2">
          <button class="btn btn-outline" type="button" data-comment-action="cancel" data-ticket-id="${ticketId}" data-comment-id="${c.id}">Cancel</button>
          <button class="btn btn-primary" type="button" data-comment-action="save" data-ticket-id="${ticketId}" data-comment-id="${c.id}">Save</button>
        </div>
      </div>
    </div>
  `
}

function escapeHtml(value: string) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function escapeAttr(value: string) {
  // Keeps it safe inside HTML attribute context.
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
