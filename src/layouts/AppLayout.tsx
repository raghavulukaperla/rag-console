import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sidebar } from '@/components/sidebar/Sidebar'
import { SearchDialog } from '@/components/sidebar/SearchDialog'
import { StorageWarningBanner } from '@/components/common/StorageWarningBanner'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useConversationStore } from '@/store/conversationStore'
import { useChatStore } from '@/store/chatStore'

export function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const navigate = useNavigate()
  const createConversation = useConversationStore((s) => s.createConversation)
  const stopGenerating = useChatStore((s) => s.stopGenerating)

  useKeyboardShortcuts({
    onSearch: () => setSearchOpen(true),
    onNewChat: () => {
      createConversation()
      navigate('/chat')
    },
    onStopGeneration: () => stopGenerating(),
  })

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <div className="hidden md:block">
        <Sidebar onSearchClick={() => setSearchOpen(true)} />
      </div>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 animate-slide-up">
            <Sidebar
              onSearchClick={() => {
                setSearchOpen(true)
                setMobileSidebarOpen(false)
              }}
              onNavigate={() => setMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-border p-2 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            onClick={() => setMobileSidebarOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <span className="text-sm font-medium">RAG Console</span>
        </div>
        <StorageWarningBanner />
        <div className="min-h-0 flex-1">
          <Outlet />
        </div>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
