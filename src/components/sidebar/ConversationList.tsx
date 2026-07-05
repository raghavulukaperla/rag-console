import { useMemo } from 'react'
import { List } from 'react-window'
import type { RowComponentProps } from 'react-window'
import { useConversationStore } from '@/store/conversationStore'
import { ConversationItem } from '@/components/sidebar/ConversationItem'

interface ConversationListProps {
  searchQuery?: string
  onNavigate?: () => void
}

const ROW_HEIGHT = 40

interface RowExtraProps {
  conversations: ReturnType<typeof useConversationStore.getState>['conversations']
  activeConversationId: string | null
  searchQuery?: string
  onNavigate?: () => void
}

function Row({
  index,
  style,
  conversations,
  activeConversationId,
  searchQuery,
  onNavigate,
}: RowComponentProps<RowExtraProps>) {
  const conversation = conversations[index]
  if (!conversation) return null
  return (
    <div style={style}>
      <ConversationItem
        conversation={conversation}
        isActive={conversation.id === activeConversationId}
        searchQuery={searchQuery}
        onNavigate={onNavigate}
      />
    </div>
  )
}

export function ConversationList({ searchQuery, onNavigate }: ConversationListProps) {
  const allConversations = useConversationStore((s) => s.conversations)
  const activeConversationId = useConversationStore((s) => s.activeConversationId)

  const conversations = useMemo(() => {
    const filtered = searchQuery?.trim()
      ? allConversations.filter(
          (c) =>
            c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.messages.some((m) => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
        )
      : allConversations
    return [...filtered].sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt)
    )
  }, [allConversations, searchQuery])

  if (conversations.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 text-center text-sm text-muted-foreground">
        {searchQuery
          ? 'No conversations match your search.'
          : 'No conversations yet. Start a new chat!'}
      </div>
    )
  }

  return (
    <div className="min-h-0 flex-1">
      <List
        rowCount={conversations.length}
        rowHeight={ROW_HEIGHT}
        rowComponent={Row}
        rowProps={{ conversations, activeConversationId, searchQuery, onNavigate }}
        overscanCount={8}
        className="px-1"
      />
    </div>
  )
}
