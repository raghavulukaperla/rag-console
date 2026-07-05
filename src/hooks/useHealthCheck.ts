import { useMutation } from '@tanstack/react-query'
import { checkHealth } from '@/api/health'
import type { ApiConfiguration, ConnectionTestResult } from '@/types/config'
import { ApiError } from '@/types/api'

export function useHealthCheck() {
  return useMutation<ConnectionTestResult, Error, ApiConfiguration>({
    mutationFn: async (config) => {
      const start = performance.now()
      try {
        const result = await checkHealth(config)
        const durationMs = Math.round(performance.now() - start)
        if (result.ok) {
          return {
            status: 'connected',
            message: `Connected (${result.statusCode})`,
            durationMs,
            checkedAt: new Date().toISOString(),
          }
        }
        return {
          status: 'error',
          message: `Health check failed with status ${result.statusCode}`,
          durationMs,
          checkedAt: new Date().toISOString(),
        }
      } catch (err) {
        const apiError =
          err instanceof ApiError
            ? err
            : new ApiError({ kind: 'unknown', message: 'Unknown error' })
        return {
          status: 'error',
          message: apiError.message,
          detail: apiError.kind,
          durationMs: Math.round(performance.now() - start),
          checkedAt: new Date().toISOString(),
        }
      }
    },
  })
}
