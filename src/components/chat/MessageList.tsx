import { ArrowDown, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MessageBubble } from '@/components/chat/MessageBubble'
import { useAutoScroll } from '@/hooks/useAutoScroll'
import { useSettingsStore } from '@/store/settingsStore'
import type { Message } from '@/types/chat'

interface MessageListProps {
  messages: Message[]
  onRegenerate: (messageId: string) => void
}

export function MessageList({ messages, onRegenerate }: MessageListProps) {
  const autoScrollEnabled = useSettingsStore((s) => s.settings.chat.autoScrollEnabled)
  const lastMessage = messages[messages.length - 1]
  const { containerRef, isAtBottom, scrollToBottom } = useAutoScroll(
    `${messages.length}:${lastMessage?.content.length ?? 0}`,
    autoScrollEnabled
  )

  if (messages.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
        <Sparkles className="size-8" />
        <p className="text-sm">
          Ask a question to get started. Sources from your documents will appear alongside the
          answer.
        </p>
      </div>
    )
  }

  return (
    <div className="relative h-full">
      <div ref={containerRef} className="h-full overflow-y-auto px-4 md:px-8">
        <div className="mx-auto flex max-w-3xl flex-col divide-y divide-border/50">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onRegenerate={() => onRegenerate(message.id)}
            />
          ))}
        </div>
        <div className="h-4" />
      </div>

      {!isAtBottom && (
        <Button
          size="icon-sm"
          variant="secondary"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full shadow-md"
          aria-label="Scroll to bottom"
          onClick={scrollToBottom}
        >
          <ArrowDown className="size-4" />
        </Button>
      )}
    </div>
  )
}
