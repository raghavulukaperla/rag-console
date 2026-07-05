import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.MOCK_PORT || 4000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() })
})

app.get('/api/models', (_req, res) => {
  res.json({
    models: [
      {
        id: 'rag-default',
        name: 'RAG Default',
        description: 'Retrieval-augmented generation over your document store',
      },
      {
        id: 'rag-fast',
        name: 'RAG Fast',
        description: 'Lower-latency variant with a smaller retriever',
      },
    ],
  })
})

function buildAnswer(message) {
  return `Here's a mock answer to: "${message}".\n\nThis response demonstrates **markdown** rendering, including:\n\n- Bulleted lists\n- \`inline code\`\n- and a fenced code block:\n\n\`\`\`ts\nfunction greet(name: string): string {\n  return \`Hello, \${name}!\`\n}\n\`\`\`\n\n> Configure a real backend in Settings to replace this mock server.`
}

function buildSources() {
  return [
    {
      id: 'src-1',
      document_name: 'onboarding-guide.pdf',
      page: 3,
      score: 0.92,
      snippet:
        'To configure the backend connection, navigate to Settings and enter your API base URL...',
      metadata: {
        title: 'Onboarding Guide',
        author: 'Docs Team',
        created: '2025-01-10',
        chunk_id: 'chunk-0042',
        collection: 'handbooks',
      },
    },
    {
      id: 'src-2',
      document_name: 'api-reference.md',
      page: 1,
      score: 0.81,
      snippet:
        'The /api/chat endpoint accepts a JSON body with message, conversation_id, and history fields...',
      metadata: {
        title: 'API Reference',
        author: 'Platform Team',
        created: '2025-03-22',
        chunk_id: 'chunk-0007',
        collection: 'reference',
      },
    },
  ]
}

app.post('/api/chat', async (req, res) => {
  const { message = '' } = req.body ?? {}
  const isStream = req.query.stream === 'true'
  const answer = buildAnswer(message)
  const sources = buildSources()

  if (!isStream) {
    res.json({ response: answer, sources, conversation_id: req.body?.conversation_id })
    return
  }

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  const words = answer.split(/(\s+)/)
  let sentSources = false

  for (const word of words) {
    if (req.socket.destroyed) break
    res.write(`data: ${JSON.stringify({ delta: word })}\n\n`)
    if (!sentSources && Math.random() > 0.7) {
      res.write(`data: ${JSON.stringify({ delta: '', sources })}\n\n`)
      sentSources = true
    }
    await new Promise((resolve) => setTimeout(resolve, 25))
  }

  if (!sentSources) {
    res.write(`data: ${JSON.stringify({ delta: '', sources })}\n\n`)
  }
  res.write('data: [DONE]\n\n')
  res.end()
})

app.listen(PORT, () => {
  console.log(`Mock RAG backend listening on http://localhost:${PORT}`)
})
