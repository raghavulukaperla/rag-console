import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useSettingsStore } from '@/store/settingsStore'

export function ChatSettings() {
  const chat = useSettingsStore((s) => s.settings.chat)
  const updateChat = useSettingsStore((s) => s.updateChat)

  const rows: { key: keyof typeof chat; label: string; description: string }[] = [
    {
      key: 'streamingEnabled',
      label: 'Streaming',
      description: 'Show assistant responses as they are generated.',
    },
    {
      key: 'markdownEnabled',
      label: 'Markdown Rendering',
      description: 'Render assistant responses as formatted markdown.',
    },
    {
      key: 'autoScrollEnabled',
      label: 'Auto Scroll',
      description: 'Automatically scroll to the latest message.',
    },
  ]

  return (
    <div className="flex max-w-2xl flex-col gap-3">
      {rows.map((row) => (
        <div
          key={row.key}
          className="flex items-center justify-between rounded-md border border-border px-3 py-2.5"
        >
          <div>
            <Label htmlFor={row.key}>{row.label}</Label>
            <p className="text-xs text-muted-foreground">{row.description}</p>
          </div>
          <Switch
            id={row.key}
            checked={chat[row.key]}
            onCheckedChange={(checked) => updateChat({ [row.key]: checked })}
          />
        </div>
      ))}
    </div>
  )
}
