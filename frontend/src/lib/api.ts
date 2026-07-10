import { isDemoMode } from './demoMode'

export class ApiError extends Error {
  status: number
  error_code?: string
  message_kk?: string
  message_ru?: string

  constructor(
    status: number,
    message: string,
    opts?: { error_code?: string; message_kk?: string; message_ru?: string },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.error_code = opts?.error_code
    this.message_kk = opts?.message_kk
    this.message_ru = opts?.message_ru
  }
}

function demoHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra)
  if (isDemoMode()) {
    headers.set('X-Demo-Mode', '1')
  }
  return headers
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) {
    // Handle empty bodies gracefully
    const text = await res.text()
    if (!text) return undefined as T
    try {
      return JSON.parse(text) as T
    } catch {
      return text as unknown as T
    }
  }

  let body: {
    error_code?: string
    message_kk?: string
    message_ru?: string
    message?: string
  } | null = null

  try {
    body = await res.json()
  } catch {
    body = null
  }

  throw new ApiError(res.status, body?.message ?? res.statusText, {
    error_code: body?.error_code,
    message_kk: body?.message_kk,
    message_ru: body?.message_ru,
  })
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(path, {
    method: 'GET',
    headers: demoHeaders(),
  })
  return handleResponse<T>(res)
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const headers = demoHeaders({ 'Content-Type': 'application/json' })
  const res = await fetch(path, {
    method: 'POST',
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  return handleResponse<T>(res)
}

export async function apiPostForm<T>(path: string, formData: FormData): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: demoHeaders(),
    body: formData,
  })
  return handleResponse<T>(res)
}
