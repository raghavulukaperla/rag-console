import type { ApiConfiguration } from '@/types/config'
import { rawRequest } from '@/api/client'

export interface HealthCheckResult {
  ok: boolean
  statusCode: number
  body?: unknown
}

export async function checkHealth(
  config: ApiConfiguration,
  signal?: AbortSignal
): Promise<HealthCheckResult> {
  const response = await rawRequest({ method: 'GET', path: config.healthEndpoint, config, signal })
  let body: unknown
  try {
    body = await response.clone().json()
  } catch {
    body = undefined
  }
  return { ok: response.ok, statusCode: response.status, body }
}
