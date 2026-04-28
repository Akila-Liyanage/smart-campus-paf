export type AuthResponse = {
  success: boolean
  message: string
  userId?: number
  username?: string
  email?: string
  role?: 'USER' | 'TECHNICIAN' | 'ADMIN'
}

export function getApiBase() {
  const base = import.meta.env.VITE_API_BASE as string | undefined
  return (base && base.trim()) || 'http://localhost:8080'
}

async function requestJson<TResponse>(method: string, path: string, body?: unknown): Promise<TResponse> {
  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const contentType = res.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => '')

  if (!res.ok) {
    const message =
      (payload &&
        typeof payload === 'object' &&
        (('message' in payload && String((payload as any).message)) ||
          ('detail' in payload && String((payload as any).detail)) ||
          ('error' in payload && String((payload as any).error)) ||
          ('title' in payload && String((payload as any).title)))) ||
      (typeof payload === 'string' && payload) ||
      `Request failed (${res.status})`
    throw new Error(message)
  }

  return payload as TResponse
}

async function requestForm<TResponse>(method: string, path: string, body: FormData): Promise<TResponse> {
  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    body,
  })

  const contentType = res.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => '')

  if (!res.ok) {
    const message =
      (payload &&
        typeof payload === 'object' &&
        (('message' in payload && String((payload as any).message)) ||
          ('detail' in payload && String((payload as any).detail)) ||
          ('error' in payload && String((payload as any).error)) ||
          ('title' in payload && String((payload as any).title)))) ||
      (typeof payload === 'string' && payload) ||
      `Request failed (${res.status})`
    throw new Error(message)
  }

  return payload as TResponse
}

export async function getJson<TResponse>(path: string): Promise<TResponse> {
  return requestJson<TResponse>('GET', path)
}

export async function postJson<TResponse>(path: string, body: unknown): Promise<TResponse> {
  return requestJson<TResponse>('POST', path, body)
}

export async function postForm<TResponse>(path: string, body: FormData): Promise<TResponse> {
  return requestForm<TResponse>('POST', path, body)
}

export async function putJson<TResponse>(path: string, body: unknown): Promise<TResponse> {
  return requestJson<TResponse>('PUT', path, body)
}

export async function patchJson<TResponse>(path: string, body: unknown): Promise<TResponse> {
  return requestJson<TResponse>('PATCH', path, body)
}

export async function deleteJson<TResponse>(path: string): Promise<TResponse> {
  return requestJson<TResponse>('DELETE', path)
}

const AUTH_STORAGE_KEY = 'campus_auth'

export function saveAuth(auth: AuthResponse) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
}

export function loadAuth(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthResponse
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}
