export type Theme = 'light' | 'dark' | 'system'

export interface GeneralSettings {
  theme: Theme
  language: string
}

export interface ChatSettings {
  streamingEnabled: boolean
  markdownEnabled: boolean
  autoScrollEnabled: boolean
}

export interface AdvancedSettings {
  requestTimeoutMs: number
  debugMode: boolean
  showRawJson: boolean
  loggingEnabled: boolean
}

export interface AppSettings {
  general: GeneralSettings
  chat: ChatSettings
  advanced: AdvancedSettings
}
