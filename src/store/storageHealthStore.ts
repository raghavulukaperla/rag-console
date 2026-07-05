import { create } from 'zustand'

interface StorageHealthState {
  quotaExceeded: boolean
  nearlyFullWarned: boolean
  reportQuotaExceeded: () => void
  reportNearlyFull: () => void
  dismiss: () => void
}

export const useStorageHealthStore = create<StorageHealthState>()((set) => ({
  quotaExceeded: false,
  nearlyFullWarned: false,
  reportQuotaExceeded: () => set({ quotaExceeded: true }),
  reportNearlyFull: () => set({ nearlyFullWarned: true }),
  dismiss: () => set({ quotaExceeded: false }),
}))
