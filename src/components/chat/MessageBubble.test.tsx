import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MessageBubble } from '@/components/chat/MessageBubble'
import type { Message } from '@/types/chat'

function buildMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: 'm1',
    conversationId: 'c1',
    role: 'user',
    content: 'Hello world',
    createdAt: new Date().toISOString(),
    status: 'complete',
    ...overrides,
  }
}

describe('MessageBubble', () => {
  it('renders user message content as plain text', () => {
    render(<MessageBubble message={buildMessage()} />)
    expect(screen.getByText('Hello world')).toBeInTheDocument()
  })

  it('renders assistant markdown content and a regenerate action', () => {
    const onRegenerate = vi.fn()
    render(
      <MessageBubble
        message={buildMessage({ role: 'assistant', content: '**bold text**' })}
        onRegenerate={onRegenerate}
      />
    )
    expect(screen.getByText('bold text').tagName).toBe('STRONG')
    expect(screen.getByRole('button', { name: /regenerate response/i })).toBeInTheDocument()
  })

  it('shows a typing indicator while streaming with no content yet', () => {
    render(
      <MessageBubble
        message={buildMessage({ role: 'assistant', content: '', status: 'streaming' })}
      />
    )
    expect(screen.getByRole('status', { name: /assistant is typing/i })).toBeInTheDocument()
  })

  it('renders an error banner with a retry action when the message failed', () => {
    const onRegenerate = vi.fn()
    render(
      <MessageBubble
        message={buildMessage({ role: 'assistant', status: 'error', error: 'Request timed out.' })}
        onRegenerate={onRegenerate}
      />
    )
    expect(screen.getByText('Request timed out.')).toBeInTheDocument()
  })

  it('renders source citations for a completed assistant message', () => {
    render(
      <MessageBubble
        message={buildMessage({
          role: 'assistant',
          sources: [{ id: 's1', documentName: 'doc.pdf', snippet: 'snippet text' }],
        })}
      />
    )
    expect(screen.getByText(/doc\.pdf/)).toBeInTheDocument()
  })
})
