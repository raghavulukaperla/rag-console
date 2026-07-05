import { z } from 'zod'
import type { Conversation } from '@/types/chat'

const messageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  createdAt: z.string(),
  status: z.enum(['pending', 'streaming', 'complete', 'error', 'stopped']),
  sources: z.array(z.any()).optional(),
  attachments: z.array(z.any()).optional(),
  liked: z.boolean().optional(),
  disliked: z.boolean().optional(),
  error: z.string().optional(),
})

const conversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  messages: z.array(messageSchema),
  pinned: z.boolean().optional(),
})

export class ImportValidationError extends Error {}

export async function parseConversationFile(file: File): Promise<Conversation> {
  const text = await file.text()
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new ImportValidationError('The selected file is not valid JSON.')
  }

  const result = conversationSchema.safeParse(json)
  if (!result.success) {
    throw new ImportValidationError(
      'The JSON file does not match the expected conversation format.'
    )
  }
  return result.data as Conversation
}
