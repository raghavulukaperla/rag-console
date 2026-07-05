import { setupServer } from 'msw/node'
import { handlers } from '@/test/mswHandlers'

export const server = setupServer(...handlers)
