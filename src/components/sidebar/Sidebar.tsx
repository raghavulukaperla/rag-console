import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Search, Settings, FolderUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NewChatButton } from '@/components/sidebar/NewChatButton'
import { ConversationList } from '@/components/sidebar/ConversationList'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { ImportExportDialog } from '@/components/common/ImportExportDialog'
import { cn } from '@/lib/utils'

interface SidebarProps {
  onSearchClick: () => void
  onNavigate?: () => void
}

export function Sidebar({ onSearchClick, onNavigate }: SidebarProps) {
  const [importExportOpen, setImportExportOpen] = useState(false)

  return (
    <aside className="flex h-full w-72 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between gap-2 p-3">
        <span className="px-1 text-sm font-semibold">RAG Console</span>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Search conversations"
          onClick={onSearchClick}
        >
          <Search className="size-4" />
        </Button>
      </div>

      <div className="px-3 pb-2">
        <NewChatButton onNavigate={onNavigate} />
      </div>

      <ConversationList onNavigate={onNavigate} />

      <div className="flex flex-col gap-1 border-t border-sidebar-border p-3">
        <Button
          variant="ghost"
          className="justify-start gap-2"
          onClick={() => setImportExportOpen(true)}
        >
          <FolderUp className="size-4" /> Import / Export
        </Button>
        <NavLink
          to="/settings"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent',
              isActive && 'bg-sidebar-accent font-medium'
            )
          }
        >
          <Settings className="size-4" /> Settings
        </NavLink>
        <div className="flex items-center justify-between px-1 pt-1">
          <span className="text-xs text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
      </div>

      <ImportExportDialog open={importExportOpen} onOpenChange={setImportExportOpen} />
    </aside>
  )
}
