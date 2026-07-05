import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('http://localhost:4000/api/health', () => HttpResponse.json({ status: 'ok' })),

  http.get('http://localhost:4000/api/models', () =>
    HttpResponse.json({ models: [{ id: 'm1', name: 'Model One' }] })
  ),

  http.post('http://localhost:4000/api/chat', async ({ request }) => {
    const body = (await request.json()) as { message: string; conversation_id: string }
    return HttpResponse.json({
      response: `Echo: ${body.message}`,
      sources: [{ document_name: 'doc.pdf', page: 1, score: 0.9, snippet: 'snippet text' }],
      conversation_id: body.conversation_id,
    })
  }),

  http.get('http://localhost:4000/api/unauthorized', () => new HttpResponse(null, { status: 401 })),

  // Mimics a simple Spring Boot style endpoint: GET + query param, plain text response.
  http.get('http://localhost:8081/api/rag/get-course', ({ request }) => {
    const query = new URL(request.url).searchParams.get('query')
    return HttpResponse.text(`Answer to: ${query}`)
  }),
]
