import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { ApiConfiguration, CustomHeader } from '@/types/config'
import { DEFAULT_API_CONFIG, STORAGE_KEYS } from '@/config/constants'
import { createPersistStorage } from '@/services/storageService'

interface ConfigState {
  config: ApiConfiguration
  setConfig: (config: ApiConfiguration) => void
  updateConfig: (patch: Partial<ApiConfiguration>) => void
  addCustomHeader: () => void
  updateCustomHeader: (id: string, patch: Partial<CustomHeader>) => void
  removeCustomHeader: (id: string) => void
  resetToDefault: () => void
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      config: DEFAULT_API_CONFIG,
      setConfig: (config) => set({ config }),
      updateConfig: (patch) => set((state) => ({ config: { ...state.config, ...patch } })),
      addCustomHeader: () =>
        set((state) => ({
          config: {
            ...state.config,
            customHeaders: [
              ...state.config.customHeaders,
              { id: crypto.randomUUID(), key: '', value: '', enabled: true },
            ],
          },
        })),
      updateCustomHeader: (id, patch) =>
        set((state) => ({
          config: {
            ...state.config,
            customHeaders: state.config.customHeaders.map((h) =>
              h.id === id ? { ...h, ...patch } : h
            ),
          },
        })),
      removeCustomHeader: (id) =>
        set((state) => ({
          config: {
            ...state.config,
            customHeaders: state.config.customHeaders.filter((h) => h.id !== id),
          },
        })),
      resetToDefault: () => set({ config: DEFAULT_API_CONFIG }),
    }),
    {
      name: STORAGE_KEYS.apiConfig,
      storage: createJSONStorage(createPersistStorage),
    }
  )
)
