import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useConversationStore } from '@/store/conversationStore'
import { highlightMatch } from '@/utils/highlightMatch'

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState('')
  const conversations = useConversationStore((s) => s.conversations)
  const navigate = useNavigate()

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const matches: { conversation: (typeof conversations)[number]; snippet?: string }[] = []
    for (const c of conversations) {
      const titleMatch = c.title.toLowerCase().includes(q)
      const matchingMessage = c.messages.find((m) => m.content.toLowerCase().includes(q))
      if (titleMatch || matchingMessage) {
        matches.push({ conversation: c, snippet: matchingMessage?.content })
      }
    }
    return matches.slice(0, 20)
  }, [conversations, query])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setQuery('')
      }}
    >
      <DialogContent className="top-[20%] translate-y-0 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="size-4" /> Search conversations
          </DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          placeholder="Search by title or message content…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="max-h-80 overflow-y-auto">
          {query.trim() && results.length === 0 && (
            <p className="p-4 text-center text-sm text-muted-foreground">No matches found.</p>
          )}
          {results.map(({ conversation, snippet }) => (
            <button
              key={conversation.id}
              className="flex w-full flex-col items-start gap-0.5 rounded-md p-2 text-left text-sm hover:bg-accent"
              onClick={() => {
                navigate(`/chat/${conversation.id}`)
                onOpenChange(false)
                setQuery('')
              }}
            >
              <span className="font-medium">{highlightMatch(conversation.title, query)}</span>
              {snippet && (
                <span className="line-clamp-1 text-xs text-muted-foreground">
                  {highlightMatch(snippet, query)}
                </span>
              )}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
