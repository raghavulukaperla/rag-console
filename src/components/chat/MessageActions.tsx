import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Copy, RotateCcw, Share2, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Message } from '@/types/chat'
import { useConversationStore } from '@/store/conversationStore'

interface MessageActionsProps {
  message: Message
  onRegenerate?: () => void
}

export function MessageActions({ message, onRegenerate }: MessageActionsProps) {
  const [copied, setCopied] = useState(false)
  const updateMessage = useConversationStore((s) => s.updateMessage)
  const deleteMessage = useConversationStore((s) => s.deleteMessage)

  async function handleCopy() {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ text: message.content })
        return
      } catch {
        // user cancelled share sheet - fall through to clipboard
      }
    }
    await navigator.clipboard.writeText(message.content)
    toast.success('Copied to clipboard for sharing.')
  }

  function toggleLike() {
    updateMessage(message.conversationId, message.id, {
      liked: !message.liked,
      disliked: false,
    })
  }

  function toggleDislike() {
    updateMessage(message.conversationId, message.id, {
      disliked: !message.disliked,
      liked: false,
    })
  }

  return (
    <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
      <Button size="icon-xs" variant="ghost" aria-label="Copy message" onClick={handleCopy}>
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </Button>
      {onRegenerate && (
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label="Regenerate response"
          onClick={onRegenerate}
        >
          <RotateCcw className="size-3.5" />
        </Button>
      )}
      {message.role === 'assistant' && (
        <>
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label="Like response"
            aria-pressed={message.liked}
            className={cn(message.liked && 'text-primary')}
            onClick={toggleLike}
          >
            <ThumbsUp className="size-3.5" />
          </Button>
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label="Dislike response"
            aria-pressed={message.disliked}
            className={cn(message.disliked && 'text-destructive')}
            onClick={toggleDislike}
          >
            <ThumbsDown className="size-3.5" />
          </Button>
        </>
      )}
      <Button size="icon-xs" variant="ghost" aria-label="Share message" onClick={handleShare}>
        <Share2 className="size-3.5" />
      </Button>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="Delete message"
        onClick={() => deleteMessage(message.conversationId, message.id)}
      >
        <Trash2 className="size-3.5" />
      </Button>
    </div>
  )
}
