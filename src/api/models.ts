import type { ApiConfiguration } from '@/types/config'
import { requestJson } from '@/api/client'

export interface ModelInfo {
  id: string
  name: string
  description?: string
}

interface BackendModelsResponse {
  models?: { id?: string; name?: string; description?: string }[]
}

export async function listModels(
  config: ApiConfiguration,
  signal?: AbortSignal
): Promise<ModelInfo[]> {
  const raw = await requestJson<BackendModelsResponse | BackendModelsResponse['models']>({
    method: 'GET',
    path: config.modelsEndpoint,
    config,
    signal,
  })
  const list = Array.isArray(raw) ? raw : (raw?.models ?? [])
  return list.map((m, i) => ({
    id: m.id ?? `model-${i}`,
    name: m.name ?? m.id ?? `Model ${i + 1}`,
    description: m.description,
  }))
}
