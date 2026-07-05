import { beforeEach, describe, expect, it } from 'vitest'
import { useConversationStore } from '@/store/conversationStore'
import { useStorageHealthStore } from '@/store/storageHealthStore'

beforeEach(() => {
  useConversationStore.setState({ conversations: [], activeConversationId: null })
  useStorageHealthStore.setState({ quotaExceeded: false, nearlyFullWarned: false })
  localStorage.clear()
})

describe('conversationStore', () => {
  it('creates a new conversation and marks it active', () => {
    const id = useConversationStore.getState().createConversation()
    const state = useConversationStore.getState()
    expect(state.conversations).toHaveLength(1)
    expect(state.conversations[0].id).toBe(id)
    expect(state.activeConversationId).toBe(id)
  })

  it('renames a conversation', () => {
    const id = useConversationStore.getState().createConversation()
    useConversationStore.getState().renameConversation(id, 'My renamed chat')
    expect(useConversationStore.getState().conversations[0].title).toBe('My renamed chat')
  })

  it('deletes a conversation and clears activeConversationId if it was active', () => {
    const id = useConversationStore.getState().createConversation()
    useConversationStore.getState().deleteConversation(id)
    const state = useConversationStore.getState()
    expect(state.conversations).toHaveLength(0)
    expect(state.activeConversationId).toBeNull()
  })

  it('appends and updates messages within a conversation', () => {
    const id = useConversationStore.getState().createConversation()
    useConversationStore.getState().appendMessage(id, {
      id: 'm1',
      conversationId: id,
      role: 'user',
      content: 'hello',
      createdAt: new Date().toISOString(),
      status: 'complete',
    })
    useConversationStore.getState().updateMessage(id, 'm1', { content: 'hello world' })
    const message = useConversationStore.getState().conversations[0].messages[0]
    expect(message.content).toBe('hello world')
  })

  it('only renames the title from the first message once', () => {
    const id = useConversationStore.getState().createConversation()
    const store = useConversationStore.getState()
    store.appendMessage(id, {
      id: 'm1',
      conversationId: id,
      role: 'user',
      content: 'first message',
      createdAt: new Date().toISOString(),
      status: 'complete',
    })
    store.touchConversationTitleFromFirstMessage(id, 'first message')
    store.appendMessage(id, {
      id: 'm2',
      conversationId: id,
      role: 'assistant',
      content: 'reply',
      createdAt: new Date().toISOString(),
      status: 'complete',
    })
    store.touchConversationTitleFromFirstMessage(id, 'should not overwrite')
    expect(useConversationStore.getState().conversations[0].title).toBe('first message')
  })

  it('flags nearlyFullWarned when localStorage usage crosses the warning threshold', () => {
    // Seed under an unrelated app-prefixed key so conversationStore's own persisted
    // write (triggered by createConversation below) doesn't clobber this filler data.
    localStorage.setItem('rag-console.filler', 'x'.repeat(4.5 * 1024 * 1024))
    useConversationStore.getState().createConversation()
    expect(useStorageHealthStore.getState().nearlyFullWarned).toBe(true)
  })

  it('does not flag nearlyFullWarned when storage usage is small', () => {
    useConversationStore.getState().createConversation()
    expect(useStorageHealthStore.getState().nearlyFullWarned).toBe(false)
  })

  it('also flags nearlyFullWarned on appendMessage, not just on new-conversation creation', () => {
    // A single long-running conversation should trip the warning without ever
    // starting a new chat - appendMessage fires on every message exchange.
    const id = useConversationStore.getState().createConversation()
    expect(useStorageHealthStore.getState().nearlyFullWarned).toBe(false)

    localStorage.setItem('rag-console.filler', 'x'.repeat(4.5 * 1024 * 1024))
    useConversationStore.getState().appendMessage(id, {
      id: 'm1',
      conversationId: id,
      role: 'user',
      content: 'hello',
      createdAt: new Date().toISOString(),
      status: 'complete',
    })
    expect(useStorageHealthStore.getState().nearlyFullWarned).toBe(true)
  })

  it('clears all messages while keeping the conversation', () => {
    const id = useConversationStore.getState().createConversation()
    useConversationStore.getState().appendMessage(id, {
      id: 'm1',
      conversationId: id,
      role: 'user',
      content: 'hello',
      createdAt: new Date().toISOString(),
      status: 'complete',
    })
    useConversationStore.getState().clearConversation(id)
    const state = useConversationStore.getState()
    expect(state.conversations).toHaveLength(1)
    expect(state.conversations[0].messages).toHaveLength(0)
  })
})
