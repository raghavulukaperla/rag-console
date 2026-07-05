import { z } from 'zod'

export const customHeaderSchema = z.object({
  id: z.string(),
  key: z.string(),
  value: z.string(),
  enabled: z.boolean(),
})

export const apiConfigurationSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  baseUrl: z
    .string()
    .min(1, 'Base URL is required')
    .refine((val) => /^https?:\/\/.+/.test(val), 'Base URL must start with http:// or https://'),
  chatEndpoint: z.string().min(1, 'Chat endpoint is required'),
  healthEndpoint: z.string().min(1, 'Health endpoint is required'),
  modelsEndpoint: z.string(),
  authType: z.enum(['none', 'bearer', 'apiKey', 'basic']),
  credentials: z.object({
    bearerToken: z.string(),
    apiKeyHeaderName: z.string(),
    apiKeyValue: z.string(),
    basicUsername: z.string(),
    basicPassword: z.string(),
  }),
  customHeaders: z.array(customHeaderSchema),
  timeoutMs: z
    .number()
    .min(1000, 'Timeout must be at least 1000ms')
    .max(300000, 'Timeout must be at most 300000ms'),
  streamingEnabled: z.boolean(),
  chatRequestMethod: z.enum(['POST', 'GET']),
  chatMessageParam: z.string().min(1, 'Parameter name is required'),
  chatResponseFormat: z.enum(['json', 'text']),
})

export type ApiConfigurationFormValues = z.infer<typeof apiConfigurationSchema>
