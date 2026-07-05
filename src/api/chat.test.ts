import { describe, expect, it, vi } from 'vitest'
import { sendChatMessage, streamChatMessage } from '@/api/chat'
import { buildTestConfig } from '@/test/testUtils'

describe('sendChatMessage against a GET + plain-text backend', () => {
  it('sends the message as a query param and wraps the plain-text body as the response', async () => {
    const config = buildTestConfig({
      baseUrl: 'http://localhost:8081',
      chatEndpoint: '/api/rag/get-course',
      chatRequestMethod: 'GET',
      chatMessageParam: 'query',
      chatResponseFormat: 'text',
    })

    const result = await sendChatMessage(config, { message: 'hello', conversationId: 'c1', history: [] })

    expect(result.response).toBe('Answer to: hello')
    expect(result.sources).toEqual([])
  })
})

describe('streamChatMessage against a GET + plain-text backend', () => {
  it('falls back to a single non-streamed delta instead of attempting SSE', async () => {
    const config = buildTestConfig({
      baseUrl: 'http://localhost:8081',
      chatEndpoint: '/api/rag/get-course',
      chatRequestMethod: 'GET',
      chatMessageParam: 'query',
      chatResponseFormat: 'text',
    })

    const onDelta = vi.fn()
    const full = await streamChatMessage(config, { message: 'hi', conversationId: 'c1', history: [] }, { onDelta })

    expect(onDelta).toHaveBeenCalledTimes(1)
    expect(onDelta).toHaveBeenCalledWith('Answer to: hi')
    expect(full).toBe('Answer to: hi')
  })
})
