import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useSettingsStore } from '@/store/settingsStore'

export function AdvancedSettings() {
  const advanced = useSettingsStore((s) => s.settings.advanced)
  const updateAdvanced = useSettingsStore((s) => s.updateAdvanced)

  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
        <div>
          <Label htmlFor="requestTimeoutMs">Request Timeout (ms)</Label>
          <p className="text-xs text-muted-foreground">
            Applies as the default when a backend profile doesn't override it.
          </p>
        </div>
        <Input
          id="requestTimeoutMs"
          type="number"
          step={500}
          className="w-32"
          value={advanced.requestTimeoutMs}
          onChange={(e) => updateAdvanced({ requestTimeoutMs: Number(e.target.value) })}
        />
      </div>

      <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
        <div>
          <Label htmlFor="debugMode">Debug Mode</Label>
          <p className="text-xs text-muted-foreground">
            Record request/response details in Developer Mode.
          </p>
        </div>
        <Switch
          id="debugMode"
          checked={advanced.debugMode}
          onCheckedChange={(checked) => updateAdvanced({ debugMode: checked })}
        />
      </div>

      <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
        <div>
          <Label htmlFor="showRawJson">Show Raw JSON</Label>
          <p className="text-xs text-muted-foreground">
            Display unformatted request/response bodies in Developer Mode.
          </p>
        </div>
        <Switch
          id="showRawJson"
          checked={advanced.showRawJson}
          onCheckedChange={(checked) => updateAdvanced({ showRawJson: checked })}
        />
      </div>

      <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
        <div>
          <Label htmlFor="loggingEnabled">Console Logging</Label>
          <p className="text-xs text-muted-foreground">
            Mirror request/response logs to the browser console.
          </p>
        </div>
        <Switch
          id="loggingEnabled"
          checked={advanced.loggingEnabled}
          onCheckedChange={(checked) => updateAdvanced({ loggingEnabled: checked })}
        />
      </div>
    </div>
  )
}
