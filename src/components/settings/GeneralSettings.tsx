import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { useSettingsStore } from '@/store/settingsStore'

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'ja', label: '日本語' },
  { value: 'zh', label: '中文' },
]

export function GeneralSettings() {
  const language = useSettingsStore((s) => s.settings.general.language)
  const updateGeneral = useSettingsStore((s) => s.updateGeneral)

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
        <div>
          <Label>Theme</Label>
          <p className="text-xs text-muted-foreground">Choose light, dark, or match your system.</p>
        </div>
        <ThemeToggle />
      </div>

      <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
        <div>
          <Label htmlFor="language">Language</Label>
          <p className="text-xs text-muted-foreground">Preferred display language.</p>
        </div>
        <Select value={language} onValueChange={(value) => updateGeneral({ language: value })}>
          <SelectTrigger id="language" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
