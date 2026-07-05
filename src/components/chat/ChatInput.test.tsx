import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatInput } from '@/components/chat/ChatInput'

describe('ChatInput', () => {
  it('sends the message on Enter and clears the input', async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput isGenerating={false} onSend={onSend} onStop={vi.fn()} />)

    const textarea = screen.getByPlaceholderText(/Message RAG Console/i)
    await user.type(textarea, 'Hello there{Enter}')

    expect(onSend).toHaveBeenCalledWith('Hello there', [])
    expect(textarea).toHaveValue('')
  })

  it('inserts a newline on Shift+Enter instead of sending', async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput isGenerating={false} onSend={onSend} onStop={vi.fn()} />)

    const textarea = screen.getByPlaceholderText(/Message RAG Console/i)
    await user.type(textarea, 'line one{Shift>}{Enter}{/Shift}line two')

    expect(onSend).not.toHaveBeenCalled()
    expect(textarea).toHaveValue('line one\nline two')
  })

  it('does not send an empty message', async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput isGenerating={false} onSend={onSend} onStop={vi.fn()} />)

    const textarea = screen.getByPlaceholderText(/Message RAG Console/i)
    await user.type(textarea, '{Enter}')

    expect(onSend).not.toHaveBeenCalled()
  })

  it('shows a Stop button while generating and calls onStop', async () => {
    const user = userEvent.setup()
    const onStop = vi.fn()
    render(<ChatInput isGenerating={true} onSend={vi.fn()} onStop={onStop} />)

    const stopButton = screen.getByRole('button', { name: /stop generation/i })
    await user.click(stopButton)
    expect(onStop).toHaveBeenCalledTimes(1)
  })
})
