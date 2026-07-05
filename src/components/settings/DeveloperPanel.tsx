import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useDevStore } from '@/store/devStore'
import { useSettingsStore } from '@/store/settingsStore'

export function DeveloperPanel() {
  const logs = useDevStore((s) => s.logs)
  const clearLogs = useDevStore((s) => s.clearLogs)
  const debugMode = useSettingsStore((s) => s.settings.advanced.debugMode)
  const showRawJson = useSettingsStore((s) => s.settings.advanced.showRawJson)

  if (!debugMode) {
    return (
      <p className="text-sm text-muted-foreground">
        Enable Debug Mode under Advanced settings to start recording request/response traffic here.
      </p>
    )
  }

  function formatJson(value: unknown): string {
    if (value === undefined) return '—'
    return showRawJson ? JSON.stringify(value) : JSON.stringify(value, null, 2)
  }

  return (
    <div className="flex max-w-3xl flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {logs.length} request{logs.length === 1 ? '' : 's'} recorded this session.
        </p>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5"
          onClick={clearLogs}
          disabled={logs.length === 0}
        >
          <Trash2 className="size-3.5" /> Clear
        </Button>
      </div>

      {logs.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No requests recorded yet. Send a chat message or test the connection.
        </p>
      )}

      {logs.map((log) => (
        <Collapsible key={log.id} className="rounded-lg border border-border">
          <CollapsibleTrigger className="flex w-full items-center gap-2 p-3 text-left text-sm">
            <Badge
              variant={log.error || (log.status && log.status >= 400) ? 'destructive' : 'secondary'}
            >
              {log.status ?? (log.error ? 'ERR' : '—')}
            </Badge>
            <span className="font-mono text-xs">{log.method}</span>
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{log.url}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {Math.round(log.durationMs)}ms
            </span>
          </CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-3 border-t border-border p-3 text-xs">
            <div>
              <p className="mb-1 font-medium text-muted-foreground">Request Headers</p>
              <pre className="overflow-x-auto rounded bg-muted p-2">
                {formatJson(log.requestHeaders)}
              </pre>
            </div>
            <div>
              <p className="mb-1 font-medium text-muted-foreground">Request Body</p>
              <pre className="overflow-x-auto rounded bg-muted p-2">
                {formatJson(log.requestBody)}
              </pre>
            </div>
            <div>
              <p className="mb-1 font-medium text-muted-foreground">Response Body</p>
              <pre className="overflow-x-auto rounded bg-muted p-2">
                {log.error ?? formatJson(log.responseBody)}
              </pre>
            </div>
            <p className="text-muted-foreground">{new Date(log.timestamp).toLocaleString()}</p>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  )
}
