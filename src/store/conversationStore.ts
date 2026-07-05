import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { toast } from 'sonner'
import type { Conversation, Message } from '@/types/chat'
import { CONVERSATION_TITLE_MAX_LENGTH, MAX_CONVERSATIONS, STORAGE_KEYS } from '@/config/constants'
import { createPersistStorage, isStorageNearlyFull } from '@/services/storageService'
import { useStorageHealthStore } from '@/store/storageHealthStore'

interface ConversationState {
  conversations: Conversation[]
  activeConversationId: string | null
  createConversation: () => string
  renameConversation: (id: string, title: string) => void
  deleteConversation: (id: string) => void
  setActiveConversation: (id: string | null) => void
  touchConversationTitleFromFirstMessage: (id: string, content: string) => void
  replaceMessages: (conversationId: string, messages: Message[]) => void
  appendMessage: (conversationId: string, message: Message) => void
  updateMessage: (conversationId: string, messageId: string, patch: Partial<Message>) => void
  deleteMessage: (conversationId: string, messageId: string) => void
  clearConversation: (conversationId: string) => void
  importConversation: (conversation: Conversation) => void
  getActiveConversation: () => Conversation | undefined
}

function createEmptyConversation(): Conversation {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title: 'New Chat',
    createdAt: now,
    updatedAt: now,
    messages: [],
  }
}

/** Warns once per session the first time localStorage usage crosses the nearly-full threshold. */
function checkStorageHealth(): void {
  const storageHealth = useStorageHealthStore.getState()
  if (storageHealth.nearlyFullWarned || !isStorageNearlyFull()) return
  storageHealth.reportNearlyFull()
  toast.warning('Browser storage is getting full', {
    description: 'Consider exporting or deleting some old conversations to free up space.',
  })
}

export const useConversationStore = create<ConversationState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,

      createConversation: () => {
        const conversation = createEmptyConversation()
        set((state) => ({
          conversations: [conversation, ...state.conversations].slice(0, MAX_CONVERSATIONS),
          activeConversationId: conversation.id,
        }))
        checkStorageHealth()
        return conversation.id
      },

      renameConversation: (id, title) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id
              ? { ...c, title: title.trim() || c.title, updatedAt: new Date().toISOString() }
              : c
          ),
        })),

      deleteConversation: (id) =>
        set((state) => {
          const conversations = state.conversations.filter((c) => c.id !== id)
          const activeConversationId =
            state.activeConversationId === id
              ? (conversations[0]?.id ?? null)
              : state.activeConversationId
          return { conversations, activeConversationId }
        }),

      setActiveConversation: (id) => set({ activeConversationId: id }),

      touchConversationTitleFromFirstMessage: (id, content) =>
        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== id || c.messages.length > 1) return c
            const title = content.trim().slice(0, CONVERSATION_TITLE_MAX_LENGTH) || c.title
            return { ...c, title }
          }),
        })),

      replaceMessages: (conversationId, messages) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, messages, updatedAt: new Date().toISOString() } : c
          ),
        })),

      appendMessage: (conversationId, message) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, message], updatedAt: new Date().toISOString() }
              : c
          ),
        }))
        checkStorageHealth()
      },

      updateMessage: (conversationId, messageId, patch) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) => (m.id === messageId ? { ...m, ...patch } : m)),
                  updatedAt: new Date().toISOString(),
                }
              : c
          ),
        })),

      deleteMessage: (conversationId, messageId) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: c.messages.filter((m) => m.id !== messageId) }
              : c
          ),
        })),

      clearConversation: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, messages: [] } : c
          ),
        })),

      importConversation: (conversation) =>
        set((state) => ({
          conversations: [
            { ...conversation, id: crypto.randomUUID() },
            ...state.conversations,
          ].slice(0, MAX_CONVERSATIONS),
        })),

      getActiveConversation: () => {
        const state = get()
        return state.conversations.find((c) => c.id === state.activeConversationId)
      },
    }),
    {
      name: STORAGE_KEYS.conversations,
      storage: createJSONStorage(createPersistStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
      }),
    }
  )
)
