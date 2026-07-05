import type { ChatRequest, ChatResponse, Source, DocumentMetadata } from '@/types/chat'

/**
 * The only place that knows the backend's wire format. If a backend uses
 * different field names, edit the mapping functions below - nothing else in
 * the app touches raw request/response JSON.
 */

interface BackendChatRequest {
  message: string
  conversation_id: string
  history: { role: string; content: string }[]
}

interface BackendSource {
  id?: string
  document_name?: string
  document?: string
  page?: number
  score?: number
  snippet?: string
  text?: string
  metadata?: Record<string, unknown>
}

interface BackendChatResponse {
  response?: string
  answer?: string
  message?: string
  sources?: BackendSource[]
  conversation_id?: string
}

export function toBackendChatRequest(request: ChatRequest): BackendChatRequest {
  return {
    message: request.message,
    conversation_id: request.conversationId,
    history: request.history.map((item) => ({ role: item.role, content: item.content })),
  }
}

function toDocumentMetadata(
  raw: Record<string, unknown> | undefined
): DocumentMetadata | undefined {
  if (!raw) return undefined
  const metadata: DocumentMetadata = {}
  for (const [key, value] of Object.entries(raw)) {
    metadata[key] = typeof value === 'string' ? value : JSON.stringify(value)
  }
  return metadata
}

function toSource(raw: BackendSource, index: number): Source {
  return {
    id: raw.id ?? `source-${index}`,
    documentName: raw.document_name ?? raw.document ?? 'Untitled document',
    page: raw.page,
    score: raw.score,
    snippet: raw.snippet ?? raw.text ?? '',
    metadata: toDocumentMetadata(raw.metadata),
  }
}

export function fromBackendChatResponse(raw: unknown): ChatResponse {
  const data = (raw ?? {}) as BackendChatResponse
  return {
    response: data.response ?? data.answer ?? data.message ?? '',
    sources: Array.isArray(data.sources) ? data.sources.map(toSource) : [],
    conversationId: data.conversation_id,
  }
}

/** Parses a single SSE chunk payload into incremental text + optional sources. */
export function fromStreamChunk(payload: string): { delta: string; sources?: Source[] } {
  try {
    const parsed = JSON.parse(payload) as BackendChatResponse & { delta?: string; token?: string }
    const sources = Array.isArray(parsed.sources) ? parsed.sources.map(toSource) : undefined

    if (typeof parsed.delta === 'string') return { delta: parsed.delta, sources }
    if (typeof parsed.token === 'string') return { delta: parsed.token, sources }
    if (typeof parsed.response === 'string') return { delta: parsed.response, sources }
    return { delta: '', sources }
  } catch {
    return { delta: payload }
  }
}
