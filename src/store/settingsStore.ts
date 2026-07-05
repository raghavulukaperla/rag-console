import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { AppSettings, Theme } from '@/types/settings'
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '@/config/constants'
import { createPersistStorage } from '@/services/storageService'

interface SettingsState {
  settings: AppSettings
  setTheme: (theme: Theme) => void
  updateGeneral: (patch: Partial<AppSettings['general']>) => void
  updateChat: (patch: Partial<AppSettings['chat']>) => void
  updateAdvanced: (patch: Partial<AppSettings['advanced']>) => void
  resetToDefault: () => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      setTheme: (theme) =>
        set((state) => ({
          settings: { ...state.settings, general: { ...state.settings.general, theme } },
        })),
      updateGeneral: (patch) =>
        set((state) => ({
          settings: { ...state.settings, general: { ...state.settings.general, ...patch } },
        })),
      updateChat: (patch) =>
        set((state) => ({
          settings: { ...state.settings, chat: { ...state.settings.chat, ...patch } },
        })),
      updateAdvanced: (patch) =>
        set((state) => ({
          settings: { ...state.settings, advanced: { ...state.settings.advanced, ...patch } },
        })),
      resetToDefault: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: createJSONStorage(createPersistStorage),
    }
  )
)
