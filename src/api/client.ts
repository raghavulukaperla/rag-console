import type { ApiConfiguration } from '@/types/config'
import { ApiError } from '@/types/api'
import type { RequestLogEntry } from '@/types/api'
import { useDevStore } from '@/store/devStore'
import { useSettingsStore } from '@/store/settingsStore'

export function buildUrl(
  config: ApiConfiguration,
  endpointPath: string,
  query?: Record<string, string>
): string {
  const base = config.baseUrl.replace(/\/+$/, '')
  const path = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`
  const url = `${base}${path}`
  if (!query || Object.keys(query).length === 0) return url
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}${new URLSearchParams(query).toString()}`
}

export function buildHeaders(
  config: ApiConfiguration,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = { ...extra }

  switch (config.authType) {
    case 'bearer':
      if (config.credentials.bearerToken) {
        headers['Authorization'] = `Bearer ${config.credentials.bearerToken}`
      }
      break
    case 'apiKey':
      if (config.credentials.apiKeyValue) {
        headers[config.credentials.apiKeyHeaderName || 'X-API-Key'] = config.credentials.apiKeyValue
      }
      break
    case 'basic':
      if (config.credentials.basicUsername || config.credentials.basicPassword) {
        const encoded = btoa(
          `${config.credentials.basicUsername}:${config.credentials.basicPassword}`
        )
        headers['Authorization'] = `Basic ${encoded}`
      }
      break
    case 'none':
    default:
      break
  }

  for (const header of config.customHeaders) {
    if (header.enabled && header.key.trim()) {
      headers[header.key] = header.value
    }
  }

  return headers
}

interface RequestOptions {
  method?: string
  path: string
  config: ApiConfiguration
  body?: unknown
  query?: Record<string, string>
  signal?: AbortSignal
  isFormData?: boolean
}

async function withTimeout<T>(
  timeoutMs: number,
  externalSignal: AbortSignal | undefined,
  run: (signal: AbortSignal) => Promise<T>
): Promise<T> {
  const controller = new AbortController()
  const onExternalAbort = () => controller.abort()
  externalSignal?.addEventListener('abort', onExternalAbort)

  const timeoutId =
    timeoutMs > 0
      ? setTimeout(() => controller.abort(new DOMException('Timeout', 'TimeoutError')), timeoutMs)
      : undefined

  try {
    return await run(controller.signal)
  } finally {
    if (timeoutId) clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
}

function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err
  if (err instanceof DOMException && err.name === 'TimeoutError') {
    return new ApiError({ kind: 'timeout', message: 'Request timed out.' })
  }
  if (err instanceof DOMException && err.name === 'AbortError') {
    return new ApiError({ kind: 'network', message: 'Request was aborted.' })
  }
  if (err instanceof TypeError) {
    return new ApiError({
      kind: 'network',
      message: 'Network unavailable or the server could not be reached.',
    })
  }
  return new ApiError({
    kind: 'unknown',
    message: err instanceof Error ? err.message : 'Unknown error occurred.',
  })
}

function logRequest(entry: RequestLogEntry): void {
  const { debugMode, loggingEnabled } = useSettingsStore.getState().settings.advanced
  if (debugMode) {
    useDevStore.getState().addLog(entry)
  }
  if (loggingEnabled) {
    console.log(`[RAG Console] ${entry.method} ${entry.url}`, entry)
  }
}

/** Performs a request and returns the raw Response so callers can branch on streaming vs JSON. */
export async function rawRequest(options: RequestOptions): Promise<Response> {
  const { method = 'GET', path, config, body, query, signal, isFormData } = options
  const url = buildUrl(config, path, query)
  const hasBody = body !== undefined && method !== 'GET'
  const headers = buildHeaders(config, isFormData || !hasBody ? undefined : { 'Content-Type': 'application/json' })
  const start = performance.now()

  let response: Response
  try {
    response = await withTimeout(config.timeoutMs, signal, (innerSignal) =>
      fetch(url, {
        method,
        headers,
        body: !hasBody ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
        signal: innerSignal,
      })
    )
  } catch (err) {
    const apiError = toApiError(err)
    logRequest({
      id: crypto.randomUUID(),
      url,
      method,
      requestHeaders: headers,
      requestBody: body,
      durationMs: performance.now() - start,
      timestamp: new Date().toISOString(),
      error: apiError.message,
    })
    throw apiError
  }

  const durationMs = performance.now() - start

  if (!response.ok) {
    let responseBody: unknown
    try {
      responseBody = await response.clone().json()
    } catch {
      try {
        responseBody = await response.clone().text()
      } catch {
        responseBody = undefined
      }
    }
    logRequest({
      id: crypto.randomUUID(),
      url,
      method,
      requestHeaders: headers,
      requestBody: body,
      status: response.status,
      responseBody,
      durationMs,
      timestamp: new Date().toISOString(),
    })
    throw new ApiError({
      kind: 'http',
      message: httpErrorMessage(response.status),
      status: response.status,
      body: responseBody,
    })
  }

  logRequest({
    id: crypto.randomUUID(),
    url,
    method,
    requestHeaders: headers,
    requestBody: body,
    status: response.status,
    durationMs,
    timestamp: new Date().toISOString(),
  })

  return response
}

export async function requestJson<T>(options: RequestOptions): Promise<T> {
  const response = await rawRequest(options)
  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError({ kind: 'parse', message: 'Failed to parse server response as JSON.' })
  }
}

export async function requestText(options: RequestOptions): Promise<string> {
  const response = await rawRequest(options)
  return response.text()
}

function httpErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return 'Unauthorized (401). Check your authentication credentials in Settings.'
    case 403:
      return 'Forbidden (403). You do not have permission to access this resource.'
    case 404:
      return 'Not found (404). Check that the endpoint path is correct in Settings.'
    case 500:
      return 'Internal server error (500). The backend encountered a problem.'
    default:
      return `Request failed with status ${status}.`
  }
}
