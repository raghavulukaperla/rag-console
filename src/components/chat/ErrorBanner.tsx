import { AlertTriangle, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ErrorBannerProps {
  message: string
  onRetry?: () => void
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <div className="flex-1">
        <p className="font-medium">Something went wrong</p>
        <p className="mt-0.5 text-destructive/90">{message}</p>
      </div>
      {onRetry && (
        <Button
          size="sm"
          variant="outline"
          className="shrink-0 gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
          onClick={onRetry}
        >
          <RotateCcw className="size-3.5" /> Retry
        </Button>
      )}
    </div>
  )
}
