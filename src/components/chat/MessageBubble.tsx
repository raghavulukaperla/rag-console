import { memo } from 'react'
import { Bot, Paperclip, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Message } from '@/types/chat'
import { MarkdownRenderer } from '@/components/chat/MarkdownRenderer'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { SourceCitationPanel } from '@/components/chat/SourceCitationPanel'
import { MessageActions } from '@/components/chat/MessageActions'
import { ErrorBanner } from '@/components/chat/ErrorBanner'

interface MessageBubbleProps {
  message: Message
  onRegenerate?: () => void
}

function MessageBubbleImpl({ message, onRegenerate }: MessageBubbleProps) {
  if (message.role === 'system') {
    return (
      <div className="flex justify-center py-2">
        <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
          {message.content}
        </span>
      </div>
    )
  }

  const isUser = message.role === 'user'
  const isEmptyStreaming = message.status === 'streaming' && message.content.length === 0

  return (
    <div className={cn('group flex animate-fade-in gap-3 py-3', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
        )}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </div>

      <div className={cn('flex min-w-0 max-w-[85%] flex-col gap-1', isUser && 'items-end')}>
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {message.attachments.map((att) => (
              <span
                key={att.id}
                className="flex items-center gap-1 rounded-md border border-border bg-muted/50 px-2 py-1 text-xs"
              >
                <Paperclip className="size-3" /> {att.name}
              </span>
            ))}
          </div>
        )}

        <div
          className={cn(
            'min-w-0 rounded-2xl px-4 py-2.5',
            isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'
          )}
        >
          {isEmptyStreaming ? (
            <TypingIndicator />
          ) : isUser ? (
            <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>

        {message.status === 'error' && message.error && (
          <ErrorBanner message={message.error} onRetry={onRegenerate} />
        )}

        {message.status === 'stopped' && (
          <span className="text-xs text-muted-foreground">Generation stopped.</span>
        )}

        {message.role === 'assistant' && message.sources && message.status === 'complete' && (
          <SourceCitationPanel sources={message.sources} />
        )}

        {message.status !== 'streaming' && message.status !== 'pending' && (
          <MessageActions
            message={message}
            onRegenerate={message.role === 'assistant' ? onRegenerate : undefined}
          />
        )}
      </div>
    </div>
  )
}

export const MessageBubble = memo(MessageBubbleImpl)
