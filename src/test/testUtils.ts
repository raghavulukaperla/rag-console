import type { ApiConfiguration } from '@/types/config'
import { DEFAULT_API_CONFIG } from '@/config/constants'

export function buildTestConfig(overrides: Partial<ApiConfiguration> = {}): ApiConfiguration {
  return {
    ...DEFAULT_API_CONFIG,
    credentials: { ...DEFAULT_API_CONFIG.credentials },
    customHeaders: [],
    ...overrides,
  }
}
