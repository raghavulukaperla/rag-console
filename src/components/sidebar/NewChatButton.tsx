import { SquarePen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useConversationStore } from '@/store/conversationStore'
import { useNavigate } from 'react-router-dom'

export function NewChatButton({ onNavigate }: { onNavigate?: () => void }) {
  const createConversation = useConversationStore((s) => s.createConversation)
  const navigate = useNavigate()

  return (
    <Button
      variant="outline"
      className="w-full justify-start gap-2"
      onClick={() => {
        createConversation()
        navigate('/chat')
        onNavigate?.()
      }}
    >
      <SquarePen className="size-4" />
      New Chat
      <span className="ml-auto text-xs text-muted-foreground">Ctrl+N</span>
    </Button>
  )
}
