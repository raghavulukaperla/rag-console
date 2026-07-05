import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHealthCheck } from '@/hooks/useHealthCheck'
import type { ApiConfiguration } from '@/types/config'

interface TestConnectionButtonProps {
  getConfig: () => ApiConfiguration
}

export function TestConnectionButton({ getConfig }: TestConnectionButtonProps) {
  const { mutate, data, isPending } = useHealthCheck()

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        className="w-fit gap-2"
        disabled={isPending}
        onClick={() => mutate(getConfig())}
      >
        {isPending && <Loader2 className="size-4 animate-spin" />}
        Test Connection
      </Button>

      {data && (
        <div
          className={
            data.status === 'connected'
              ? 'flex items-center gap-2 rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400'
              : 'flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive'
          }
        >
          {data.status === 'connected' ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <XCircle className="size-4 shrink-0" />
          )}
          <div>
            <p className="font-medium">{data.message}</p>
            {data.durationMs !== undefined && (
              <p className="text-xs opacity-80">
                {data.durationMs}ms {data.detail ? `· ${data.detail}` : ''}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
