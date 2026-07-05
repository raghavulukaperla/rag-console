import { create } from 'zustand'

interface ChatState {
  isGenerating: boolean
  streamingMessageId: string | null
  abortController: AbortController | null
  lastError: string | null
  startGenerating: (messageId: string, controller: AbortController) => void
  stopGenerating: () => void
  finishGenerating: () => void
  setError: (message: string | null) => void
}

export const useChatStore = create<ChatState>()((set, get) => ({
  isGenerating: false,
  streamingMessageId: null,
  abortController: null,
  lastError: null,

  startGenerating: (messageId, controller) =>
    set({
      isGenerating: true,
      streamingMessageId: messageId,
      abortController: controller,
      lastError: null,
    }),

  stopGenerating: () => {
    get().abortController?.abort()
    set({ isGenerating: false, streamingMessageId: null, abortController: null })
  },

  finishGenerating: () =>
    set({ isGenerating: false, streamingMessageId: null, abortController: null }),

  setError: (message) => set({ lastError: message }),
}))
