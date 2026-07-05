import { useRef, useState } from 'react'
import { Send, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { AttachmentPicker } from '@/components/chat/AttachmentPicker'
import type { Attachment } from '@/types/chat'

interface ChatInputProps {
  isGenerating: boolean
  onSend: (content: string, attachments: Attachment[]) => void
  onStop: () => void
}

const MAX_TEXTAREA_HEIGHT = 200

export function ChatInput({ isGenerating, onSend, onStop }: ChatInputProps) {
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function autoResize() {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`
  }

  function handleSend() {
    if (isGenerating) return
    if (!content.trim() && attachments.length === 0) return
    onSend(content, attachments)
    setContent('')
    setAttachments([])
    requestAnimationFrame(autoResize)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-border bg-background p-3 md:p-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm">
        {attachments.length > 0 && (
          <div className="px-1">
            <AttachmentPicker attachments={attachments} onChange={setAttachments} />
          </div>
        )}
        <div className="flex items-end gap-2">
          {attachments.length === 0 && (
            <div className="pb-1">
              <AttachmentPicker attachments={attachments} onChange={setAttachments} />
            </div>
          )}
          <Textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => {
              setContent(e.target.value)
              autoResize()
            }}
            onKeyDown={handleKeyDown}
            placeholder="Message RAG Console… (Shift+Enter for a new line)"
            rows={1}
            className="max-h-[200px] min-h-9 flex-1 resize-none border-0 bg-transparent p-1.5 shadow-none focus-visible:ring-0"
          />
          {isGenerating ? (
            <Button size="icon" variant="destructive" aria-label="Stop generation" onClick={onStop}>
              <Square className="size-4 fill-current" />
            </Button>
          ) : (
            <Button
              size="icon"
              aria-label="Send message"
              disabled={!content.trim() && attachments.length === 0}
              onClick={handleSend}
            >
              <Send className="size-4" />
            </Button>
          )}
        </div>
      </div>
      <p className="mx-auto mt-1.5 max-w-3xl px-1 text-center text-[11px] text-muted-foreground">
        RAG Console can make mistakes. Verify important information against the cited sources.
      </p>
    </div>
  )
}
