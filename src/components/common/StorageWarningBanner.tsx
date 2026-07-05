import { AlertTriangle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useStorageHealthStore } from '@/store/storageHealthStore'

export function StorageWarningBanner() {
  const quotaExceeded = useStorageHealthStore((s) => s.quotaExceeded)
  const dismiss = useStorageHealthStore((s) => s.dismiss)

  if (!quotaExceeded) return null

  return (
    <div className="flex items-center gap-3 border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
      <AlertTriangle className="size-4 shrink-0" />
      <p className="flex-1">
        Browser storage is full — your latest change wasn't saved. Export or delete some old
        conversations to free up space.
      </p>
      <Button
        size="icon-xs"
        variant="ghost"
        className="shrink-0 text-destructive hover:bg-destructive/10"
        aria-label="Dismiss storage warning"
        onClick={dismiss}
      >
        <X className="size-3.5" />
      </Button>
    </div>
  )
}
