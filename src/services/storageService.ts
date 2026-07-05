import { toast } from 'sonner'
import type { StateStorage } from 'zustand/middleware'
import { useStorageHealthStore } from '@/store/storageHealthStore'

const APP_STORAGE_PREFIX = 'rag-console.'

// Conservative soft-warning threshold. Real per-origin localStorage quotas vary by
// browser (commonly ~5-10MB), so this is deliberately well under the smallest of those.
const STORAGE_WARNING_THRESHOLD_BYTES = 4 * 1024 * 1024

/** Rough byte size (UTF-16 code units) of everything this app has written to localStorage. */
export function getAppStorageUsageBytes(): number {
  let total = 0
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith(APP_STORAGE_PREFIX)) continue
      total += key.length + (localStorage.getItem(key)?.length ?? 0)
    }
  } catch {
    return 0
  }
  return total
}

export function isStorageNearlyFull(): boolean {
  return getAppStorageUsageBytes() >= STORAGE_WARNING_THRESHOLD_BYTES
}

function isQuotaExceededError(err: unknown): boolean {
  if (!(err instanceof DOMException)) return false
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' || // legacy Firefox
    err.code === 22
  )
}

/**
 * A zustand-compatible localStorage adapter (for use with `createJSONStorage`) that
 * surfaces quota-exceeded write failures instead of dropping them silently - without
 * this, a full origin quota would make new messages/conversations vanish on reload
 * with no indication anything went wrong.
 */
export function createPersistStorage(): StateStorage {
  return {
    getItem: (name) => localStorage.getItem(name),
    setItem: (name, value) => {
      try {
        localStorage.setItem(name, value)
      } catch (err) {
        if (!isQuotaExceededError(err)) return
        useStorageHealthStore.getState().reportQuotaExceeded()
        toast.error("Storage is full — this change wasn't saved.", {
          description: 'Delete or export some old conversations to free up space.',
        })
      }
    },
    removeItem: (name) => {
      try {
        localStorage.removeItem(name)
      } catch {
        // ignore
      }
    },
  }
}
