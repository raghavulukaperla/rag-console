import type { ApiConfiguration } from '@/types/config'
import type { ChatRequest, ChatResponse } from '@/types/chat'
import { rawRequest, requestJson, requestText } from '@/api/client'
import {
  toBackendChatRequest,
  fromBackendChatResponse,
  fromStreamChunk,
} from '@/api/adapters/chatAdapter'
import { parseSseStream } from '@/utils/sse'
import { ApiError } from '@/types/api'

/** Builds multipart/form-data when the request carries file attachments. */
function toFormData(request: ChatRequest): FormData {
  const form = new FormData()
  const backendPayload = toBackendChatRequest(request)
  form.append('message', backendPayload.message)
  form.append('conversation_id', backendPayload.conversation_id)
  form.append('history', JSON.stringify(backendPayload.history))
  for (const attachment of request.attachments ?? []) {
    if (attachment.file) form.append('attachments', attachment.file, attachment.name)
  }
  return form
}

function hasFileAttachments(request: ChatRequest): boolean {
  return Boolean(request.attachments?.some((a) => a.file))
}

/**
 * Some backends (e.g. a simple Spring Boot controller) expose the chat endpoint as
 * `GET /path?param=message` returning plain text rather than `POST` + JSON. Both shapes
 * are supported via `chatRequestMethod` / `chatMessageParam` / `chatResponseFormat`.
 */
export async function sendChatMessage(
  config: ApiConfiguration,
  request: ChatRequest,
  signal?: AbortSignal
): Promise<ChatResponse> {
  if (config.chatRequestMethod === 'GET') {
    const query = { [config.chatMessageParam]: request.message }
    if (config.chatResponseFormat === 'text') {
      const text = await requestText({ method: 'GET', path: config.chatEndpoint, config, query, signal })
      return { response: text, sources: [] }
    }
    const raw = await requestJson<unknown>({ method: 'GET', path: config.chatEndpoint, config, query, signal })
    return fromBackendChatResponse(raw)
  }

  const useMultipart = hasFileAttachments(request)
  const requestOptions = {
    method: 'POST',
    path: config.chatEndpoint,
    config,
    body: useMultipart ? toFormData(request) : toBackendChatRequest(request),
    isFormData: useMultipart,
    signal,
  }
  if (config.chatResponseFormat === 'text') {
    const text = await requestText(requestOptions)
    return { response: text, sources: [] }
  }
  const raw = await requestJson<unknown>(requestOptions)
  return fromBackendChatResponse(raw)
}

export interface StreamChatCallbacks {
  onDelta: (delta: string) => void
  onSources?: (sources: ChatResponse['sources']) => void
}

/** Streams a chat response via SSE, invoking callbacks incrementally. Returns the full concatenated text. */
export async function streamChatMessage(
  config: ApiConfiguration,
  request: ChatRequest,
  callbacks: StreamChatCallbacks,
  signal?: AbortSignal
): Promise<string> {
  // GET/plain-text backends have no streaming protocol - fetch the full answer at once
  // and deliver it as a single delta so the UI still behaves correctly.
  if (config.chatRequestMethod === 'GET' || config.chatResponseFormat === 'text') {
    const result = await sendChatMessage(config, request, signal)
    callbacks.onDelta(result.response)
    if (result.sources && result.sources.length > 0) callbacks.onSources?.(result.sources)
    return result.response
  }

  const useMultipart = hasFileAttachments(request)
  const response = await rawRequest({
    method: 'POST',
    path: `${config.chatEndpoint}${config.chatEndpoint.includes('?') ? '&' : '?'}stream=true`,
    config,
    body: useMultipart ? toFormData(request) : toBackendChatRequest(request),
    isFormData: useMultipart,
    signal,
  })

  if (!response.body) {
    throw new ApiError({ kind: 'unknown', message: 'Streaming response had no readable body.' })
  }

  let full = ''
  for await (const payload of parseSseStream(response.body)) {
    const { delta, sources } = fromStreamChunk(payload)
    if (delta) {
      full += delta
      callbacks.onDelta(delta)
    }
    if (sources && sources.length > 0) {
      callbacks.onSources?.(sources)
    }
  }
  return full
}
