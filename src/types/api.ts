export type ApiErrorKind = 'timeout' | 'network' | 'http' | 'parse' | 'unknown'

export class ApiError extends Error {
  kind: ApiErrorKind
  status?: number
  body?: unknown

  constructor(params: { kind: ApiErrorKind; message: string; status?: number; body?: unknown }) {
    super(params.message)
    this.name = 'ApiError'
    this.kind = params.kind
    this.status = params.status
    this.body = params.body
  }
}

export interface RequestLogEntry {
  id: string
  url: string
  method: string
  requestHeaders: Record<string, string>
  requestBody?: unknown
  status?: number
  responseBody?: unknown
  durationMs: number
  timestamp: string
  error?: string
}
