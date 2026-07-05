import { describe, expect, it } from 'vitest'
import {
  fromBackendChatResponse,
  fromStreamChunk,
  toBackendChatRequest,
} from '@/api/adapters/chatAdapter'

describe('toBackendChatRequest', () => {
  it('maps camelCase request fields to the documented snake_case wire format', () => {
    const result = toBackendChatRequest({
      message: 'hi',
      conversationId: 'conv-1',
      history: [{ role: 'user', content: 'earlier' }],
    })
    expect(result).toEqual({
      message: 'hi',
      conversation_id: 'conv-1',
      history: [{ role: 'user', content: 'earlier' }],
    })
  })
})

describe('fromBackendChatResponse', () => {
  it('reads the documented response/sources shape', () => {
    const result = fromBackendChatResponse({
      response: 'hello',
      sources: [
        { document_name: 'a.pdf', page: 2, score: 0.5, snippet: 'text', metadata: { title: 'A' } },
      ],
    })
    expect(result.response).toBe('hello')
    expect(result.sources).toEqual([
      {
        id: 'source-0',
        documentName: 'a.pdf',
        page: 2,
        score: 0.5,
        snippet: 'text',
        metadata: { title: 'A' },
      },
    ])
  })

  it('falls back to alternate field names when the backend uses answer/message', () => {
    expect(fromBackendChatResponse({ answer: 'from answer field' }).response).toBe(
      'from answer field'
    )
    expect(fromBackendChatResponse({ message: 'from message field' }).response).toBe(
      'from message field'
    )
  })

  it('defaults to an empty sources array when none are present', () => {
    expect(fromBackendChatResponse({ response: 'no sources' }).sources).toEqual([])
  })
})

describe('fromStreamChunk', () => {
  it('extracts a delta from a {delta} chunk', () => {
    expect(fromStreamChunk(JSON.stringify({ delta: 'hi' }))).toEqual({
      delta: 'hi',
      sources: undefined,
    })
  })

  it('carries sources alongside an empty delta (regression: sources must not be dropped)', () => {
    const sources = [{ document_name: 'doc.pdf', snippet: 'x' }]
    const result = fromStreamChunk(JSON.stringify({ delta: '', sources }))
    expect(result.delta).toBe('')
    expect(result.sources).toHaveLength(1)
    expect(result.sources?.[0].documentName).toBe('doc.pdf')
  })

  it('treats unparsable payloads as raw text delta', () => {
    expect(fromStreamChunk('not json')).toEqual({ delta: 'not json' })
  })
})
