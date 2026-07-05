import { useState } from 'react'
import { Eraser } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { MessageList } from '@/components/chat/MessageList'
import { ChatInput } from '@/components/chat/ChatInput'
import { ErrorBanner } from '@/components/chat/ErrorBanner'
import { useConversationStore } from '@/store/conversationStore'
import { useChat } from '@/hooks/useChat'
import { useChatStore } from '@/store/chatStore'

interface ChatWindowProps {
  conversationId: string
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const [clearOpen, setClearOpen] = useState(false)
  const conversation = useConversationStore((s) =>
    s.conversations.find((c) => c.id === conversationId)
  )
  const clearConversation = useConversationStore((s) => s.clearConversation)
  const { sendMessage, regenerate, stopGenerating, isGenerating } = useChat()
  const lastError = useChatStore((s) => s.lastError)
  const setError = useChatStore((s) => s.setError)

  if (!conversation) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Conversation not found.
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h1 className="truncate text-sm font-medium">{conversation.title}</h1>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Clear conversation"
          disabled={conversation.messages.length === 0}
          onClick={() => setClearOpen(true)}
        >
          <Eraser className="size-4" />
        </Button>
      </div>

      <div className="min-h-0 flex-1">
        <MessageList messages={conversation.messages} onRegenerate={regenerate} />
      </div>

      {lastError && (
        <div className="mx-auto w-full max-w-3xl px-4 pt-2">
          <ErrorBanner message={lastError} onRetry={() => setError(null)} />
        </div>
      )}

      <ChatInput isGenerating={isGenerating} onSend={sendMessage} onStop={stopGenerating} />

      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes every message in "{conversation.title}" but keeps the conversation
              itself. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => clearConversation(conversation.id)}>
              Clear
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
