export type MessageRole = 'user' | 'assistant' | 'system'

export type MessageStatus = 'pending' | 'streaming' | 'complete' | 'error' | 'stopped'

export interface DocumentMetadata {
  title?: string
  author?: string
  created?: string
  chunkId?: string
  collection?: string
  [key: string]: string | undefined
}

export interface Source {
  id: string
  documentName: string
  page?: number
  score?: number
  snippet: string
  metadata?: DocumentMetadata
}

export interface Attachment {
  id: string
  name: string
  size: number
  type: string
  file?: File
}

export interface Message {
  id: string
  conversationId: string
  role: MessageRole
  content: string
  createdAt: string
  status: MessageStatus
  sources?: Source[]
  attachments?: Attachment[]
  liked?: boolean
  disliked?: boolean
  error?: string
}

export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: Message[]
  pinned?: boolean
}

export interface ChatRequestHistoryItem {
  role: MessageRole
  content: string
}

export interface ChatRequest {
  message: string
  conversationId: string
  history: ChatRequestHistoryItem[]
  attachments?: Attachment[]
}

export interface ChatResponse {
  response: string
  sources?: Source[]
  conversationId?: string
}
