import { create } from 'zustand'
import type { RequestLogEntry } from '@/types/api'
import { MAX_DEV_LOG_ENTRIES } from '@/config/constants'

interface DevState {
  logs: RequestLogEntry[]
  addLog: (entry: RequestLogEntry) => void
  clearLogs: () => void
}

export const useDevStore = create<DevState>()((set) => ({
  logs: [],
  addLog: (entry) =>
    set((state) => ({ logs: [entry, ...state.logs].slice(0, MAX_DEV_LOG_ENTRIES) })),
  clearLogs: () => set({ logs: [] }),
}))
