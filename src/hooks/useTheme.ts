import { useEffect } from 'react'
import { useSettingsStore } from '@/store/settingsStore'

function applyTheme(theme: 'light' | 'dark' | 'system'): void {
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', isDark)
}

export function useTheme() {
  const theme = useSettingsStore((s) => s.settings.general.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)

  useEffect(() => {
    applyTheme(theme)

    if (theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const listener = () => applyTheme('system')
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [theme])

  return { theme, setTheme }
}
