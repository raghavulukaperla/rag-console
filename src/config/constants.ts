import type { ApiConfiguration } from '@/types/config'
import type { AppSettings } from '@/types/settings'

export const STORAGE_KEYS = {
  apiConfig: 'rag-console.api-config',
  settings: 'rag-console.settings',
  conversations: 'rag-console.conversations',
  activeConversationId: 'rag-console.active-conversation-id',
} as const

export const DEFAULT_API_CONFIG: ApiConfiguration = {
  id: 'default',
  name: 'Local Mock Server',
  baseUrl: 'http://localhost:4000',
  chatEndpoint: '/api/chat',
  healthEndpoint: '/api/health',
  modelsEndpoint: '/api/models',
  authType: 'none',
  credentials: {
    bearerToken: '',
    apiKeyHeaderName: 'X-API-Key',
    apiKeyValue: '',
    basicUsername: '',
    basicPassword: '',
  },
  customHeaders: [],
  timeoutMs: 30000,
  streamingEnabled: true,
  chatRequestMethod: 'POST',
  chatMessageParam: 'message',
  chatResponseFormat: 'json',
}

export const DEFAULT_SETTINGS: AppSettings = {
  general: {
    theme: 'system',
    language: 'en',
  },
  chat: {
    streamingEnabled: true,
    markdownEnabled: true,
    autoScrollEnabled: true,
  },
  advanced: {
    requestTimeoutMs: 30000,
    debugMode: false,
    showRawJson: false,
    loggingEnabled: false,
  },
}

export const MAX_DEV_LOG_ENTRIES = 50
export const MAX_CONVERSATIONS = 200
export const CONVERSATION_TITLE_MAX_LENGTH = 60
export const SUPPORTED_ATTACHMENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
]
export const MAX_ATTACHMENT_SIZE_BYTES = 20 * 1024 * 1024
