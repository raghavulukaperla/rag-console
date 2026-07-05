export type AuthType = 'none' | 'bearer' | 'apiKey' | 'basic'

export type ChatRequestMethod = 'POST' | 'GET'

export type ChatResponseFormat = 'json' | 'text'

export interface CustomHeader {
  id: string
  key: string
  value: string
  enabled: boolean
}

export interface AuthCredentials {
  bearerToken: string
  apiKeyHeaderName: string
  apiKeyValue: string
  basicUsername: string
  basicPassword: string
}

export interface ApiConfiguration {
  id: string
  name: string
  baseUrl: string
  chatEndpoint: string
  healthEndpoint: string
  modelsEndpoint: string
  authType: AuthType
  credentials: AuthCredentials
  customHeaders: CustomHeader[]
  timeoutMs: number
  streamingEnabled: boolean
  chatRequestMethod: ChatRequestMethod
  chatMessageParam: string
  chatResponseFormat: ChatResponseFormat
}

export type ConnectionStatus = 'idle' | 'testing' | 'connected' | 'error'

export interface ConnectionTestResult {
  status: ConnectionStatus
  message: string
  detail?: string
  durationMs?: number
  checkedAt: string
}
