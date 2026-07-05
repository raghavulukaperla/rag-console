import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useConversationStore } from '@/store/conversationStore'
import { useChat } from '@/hooks/useChat'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { ChatInput } from '@/components/chat/ChatInput'

const EXAMPLE_PROMPTS = [
  'Summarize the key points from the onboarding guide.',
  'What does the API reference say about authentication?',
  'List the steps to configure a custom backend.',
]

function EmptyChatLanding() {
  const { sendMessage, isGenerating, stopGenerating } = useChat()

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
        <Sparkles className="size-10 text-muted-foreground" />
        <div>
          <h2 className="text-lg font-semibold">How can I help you today?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask a question and I'll answer using your configured knowledge base.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              onClick={() => sendMessage(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
      <ChatInput isGenerating={isGenerating} onSend={sendMessage} onStop={stopGenerating} />
    </div>
  )
}

export function ChatPage() {
  const { conversationId: routeConversationId } = useParams()
  const navigate = useNavigate()
  const activeConversationId = useConversationStore((s) => s.activeConversationId)
  const setActiveConversation = useConversationStore((s) => s.setActiveConversation)
  const conversationExists = useConversationStore((s) =>
    s.conversations.some((c) => c.id === routeConversationId)
  )

  useEffect(() => {
    if (routeConversationId && conversationExists && routeConversationId !== activeConversationId) {
      setActiveConversation(routeConversationId)
    }
  }, [routeConversationId, conversationExists, activeConversationId, setActiveConversation])

  useEffect(() => {
    if (!routeConversationId && activeConversationId) {
      navigate(`/chat/${activeConversationId}`, { replace: true })
    }
  }, [routeConversationId, activeConversationId, navigate])

  if (routeConversationId && conversationExists) {
    return <ChatWindow conversationId={routeConversationId} />
  }

  if (!routeConversationId && !activeConversationId) {
    return <EmptyChatLanding />
  }

  return null
}
