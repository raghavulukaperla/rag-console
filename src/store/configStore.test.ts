import { beforeEach, describe, expect, it } from 'vitest'
import { useConfigStore } from '@/store/configStore'
import { DEFAULT_API_CONFIG } from '@/config/constants'

beforeEach(() => {
  useConfigStore.setState({ config: DEFAULT_API_CONFIG })
})

describe('configStore', () => {
  it('updates a subset of the configuration', () => {
    useConfigStore.getState().updateConfig({ baseUrl: 'https://example.com' })
    expect(useConfigStore.getState().config.baseUrl).toBe('https://example.com')
    expect(useConfigStore.getState().config.chatEndpoint).toBe(DEFAULT_API_CONFIG.chatEndpoint)
  })

  it('adds, updates, and removes custom headers', () => {
    useConfigStore.getState().addCustomHeader()
    const added = useConfigStore.getState().config.customHeaders[0]
    expect(added).toBeDefined()

    useConfigStore.getState().updateCustomHeader(added.id, { key: 'X-Test', value: '123' })
    const updated = useConfigStore.getState().config.customHeaders[0]
    expect(updated.key).toBe('X-Test')
    expect(updated.value).toBe('123')

    useConfigStore.getState().removeCustomHeader(added.id)
    expect(useConfigStore.getState().config.customHeaders).toHaveLength(0)
  })

  it('resets to the default configuration', () => {
    useConfigStore.getState().updateConfig({ baseUrl: 'https://changed.example' })
    useConfigStore.getState().resetToDefault()
    expect(useConfigStore.getState().config).toEqual(DEFAULT_API_CONFIG)
  })
})
