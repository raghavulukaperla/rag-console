import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPersistStorage, getAppStorageUsageBytes, isStorageNearlyFull } from '@/services/storageService'
import { useStorageHealthStore } from '@/store/storageHealthStore'

beforeEach(() => {
  localStorage.clear()
  useStorageHealthStore.setState({ quotaExceeded: false, nearlyFullWarned: false })
})

describe('getAppStorageUsageBytes', () => {
  it('only counts keys belonging to this app', () => {
    localStorage.setItem('rag-console.conversations', 'x'.repeat(100))
    localStorage.setItem('someOtherApp.data', 'y'.repeat(500))
    expect(getAppStorageUsageBytes()).toBe('rag-console.conversations'.length + 100)
  })

  it('returns 0 when nothing has been stored', () => {
    expect(getAppStorageUsageBytes()).toBe(0)
  })
})

describe('isStorageNearlyFull', () => {
  it('is false for small payloads and true once the threshold is exceeded', () => {
    localStorage.setItem('rag-console.conversations', 'x'.repeat(1000))
    expect(isStorageNearlyFull()).toBe(false)

    // 4.5MB: above our 4MB warning threshold but safely under jsdom's own ~5MB localStorage cap
    localStorage.setItem('rag-console.conversations', 'x'.repeat(4.5 * 1024 * 1024))
    expect(isStorageNearlyFull()).toBe(true)
  })
})

describe('createPersistStorage', () => {
  it('delegates reads/writes/removes to localStorage under normal conditions', () => {
    const storage = createPersistStorage()
    storage.setItem('rag-console.test', 'hello')
    expect(storage.getItem('rag-console.test')).toBe('hello')
    storage.removeItem('rag-console.test')
    expect(storage.getItem('rag-console.test')).toBeNull()
  })

  it('reports quota-exceeded failures via the storage health store instead of throwing', () => {
    const storage = createPersistStorage()
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota exceeded', 'QuotaExceededError')
    })

    expect(() => storage.setItem('rag-console.conversations', 'huge-payload')).not.toThrow()
    expect(useStorageHealthStore.getState().quotaExceeded).toBe(true)

    setItemSpy.mockRestore()
  })

  it('leaves quotaExceeded false for unrelated errors', () => {
    const storage = createPersistStorage()
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('some unrelated failure')
    })

    expect(() => storage.setItem('rag-console.conversations', 'x')).not.toThrow()
    expect(useStorageHealthStore.getState().quotaExceeded).toBe(false)

    setItemSpy.mockRestore()
  })
})
