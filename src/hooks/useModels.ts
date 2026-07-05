import { useQuery } from '@tanstack/react-query'
import { listModels } from '@/api/models'
import { useConfigStore } from '@/store/configStore'

export function useModels(enabled: boolean) {
  const config = useConfigStore((s) => s.config)
  return useQuery({
    queryKey: ['models', config.baseUrl, config.modelsEndpoint],
    queryFn: () => listModels(config),
    enabled,
    retry: false,
  })
}
