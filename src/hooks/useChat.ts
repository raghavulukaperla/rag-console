import { useCallback } from 'react'
import { useConversationStore } from '@/store/conversationStore'
import { useConfigStore } from '@/store/configStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useChatStore } from '@/store/chatStore'
import { sendChatMessage, streamChatMessage } from '@/api/chat'
import { ApiError } from '@/types/api'
import type { Message, Attachment } from '@/types/chat'

function createMessage(
  conversationId: string,
  role: Message['role'],
  content: string,
  status: Message['status']
): Message {
  return {
    id: crypto.randomUUID(),
    conversationId,
    role,
    content,
    createdAt: new Date().toISOString(),
    status,
  }
}

export function useChat() {
  const isGenerating = useChatStore((s) => s.isGenerating)
  const streamingMessageId = useChatStore((s) => s.streamingMessageId)

  const runGeneration = useCallback(
    async (
      conversationId: string,
      userContent: string,
      historyOverride?: Message[],
      attachments?: Attachment[]
    ) => {
      const config = useConfigStore.getState().config
      const settings = useSettingsStore.getState().settings
      const conversationStore = useConversationStore.getState()
      const chatStore = useChatStore.getState()

      const history = (historyOverride ?? conversationStore.getActiveConversation()?.messages ?? [])
        .filter((m) => m.status === 'complete')
        .map((m) => ({ role: m.role, content: m.content }))

      const assistantMessage = createMessage(conversationId, 'assistant', '', 'streaming')
      conversationStore.appendMessage(conversationId, assistantMessage)

      const controller = new AbortController()
      chatStore.startGenerating(assistantMessage.id, controller)

      const useStreaming = config.streamingEnabled && settings.chat.streamingEnabled

      try {
        if (useStreaming) {
          const full = await streamChatMessage(
            config,
            { message: userContent, conversationId, history, attachments },
            {
              onDelta: (delta) => {
                const current = useConversationStore
                  .getState()
                  .getActiveConversation()
                  ?.messages.find((m) => m.id === assistantMessage.id)
                conversationStore.updateMessage(conversationId, assistantMessage.id, {
                  content: (current?.content ?? '') + delta,
                })
              },
              onSources: (sources) => {
                conversationStore.updateMessage(conversationId, assistantMessage.id, { sources })
              },
            },
            controller.signal
          )
          conversationStore.updateMessage(conversationId, assistantMessage.id, {
            status: 'complete',
            content: full || undefined,
          })
        } else {
          const response = await sendChatMessage(
            config,
            { message: userContent, conversationId, history, attachments },
            controller.signal
          )
          conversationStore.updateMessage(conversationId, assistantMessage.id, {
            status: 'complete',
            content: response.response,
            sources: response.sources,
          })
        }
      } catch (err) {
        if (controller.signal.aborted) {
          conversationStore.updateMessage(conversationId, assistantMessage.id, {
            status: 'stopped',
          })
        } else {
          const apiError =
            err instanceof ApiError
              ? err
              : new ApiError({ kind: 'unknown', message: 'Unknown error occurred.' })
          conversationStore.updateMessage(conversationId, assistantMessage.id, {
            status: 'error',
            error: apiError.message,
          })
          chatStore.setError(apiError.message)
        }
      } finally {
        chatStore.finishGenerating()
      }
    },
    []
  )

  const sendMessage = useCallback(
    async (content: string, attachments?: Attachment[]) => {
      const trimmed = content.trim()
      if (!trimmed) return

      const conversationStore = useConversationStore.getState()
      let conversationId = conversationStore.activeConversationId
      if (!conversationId) {
        conversationId = conversationStore.createConversation()
      }

      const userMessage = createMessage(conversationId, 'user', trimmed, 'complete')
      userMessage.attachments = attachments
      conversationStore.appendMessage(conversationId, userMessage)
      conversationStore.touchConversationTitleFromFirstMessage(conversationId, trimmed)

      await runGeneration(conversationId, trimmed, undefined, attachments)
    },
    [runGeneration]
  )

  const regenerate = useCallback(
    async (assistantMessageId: string) => {
      const conversationStore = useConversationStore.getState()
      const conversation = conversationStore.getActiveConversation()
      if (!conversation) return

      const index = conversation.messages.findIndex((m) => m.id === assistantMessageId)
      if (index <= 0) return

      const precedingUser = [...conversation.messages.slice(0, index)]
        .reverse()
        .find((m) => m.role === 'user')
      if (!precedingUser) return

      const truncatedMessages = conversation.messages.slice(0, index)
      conversationStore.replaceMessages(conversation.id, truncatedMessages)

      await runGeneration(conversation.id, precedingUser.content, truncatedMessages)
    },
    [runGeneration]
  )

  const stopGenerating = useCallback(() => {
    useChatStore.getState().stopGenerating()
  }, [])

  return { sendMessage, regenerate, stopGenerating, isGenerating, streamingMessageId }
}
