# RAG Console

A production-quality, configurable chat frontend for any Retrieval-Augmented Generation (RAG) backend. Built with React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, and Zustand.

The backend is never hardcoded — every request goes through a small API abstraction layer whose base URL, endpoints, authentication, headers, and timeout are all configured from the **Settings** page and persisted to `localStorage`.

## Features

- ChatGPT/Claude-style chat UI: sidebar with conversation history, streaming responses (SSE), stop/regenerate, markdown + code + Mermaid + KaTeX rendering, source citation panels, document metadata cards, file attachments.
- Settings page: backend base URL/endpoints, auth (none/bearer/API key/basic), unlimited custom headers, timeout, streaming toggle, Test Connection, general/chat/advanced preferences, and a Developer Mode request/response inspector.
- Conversation management: create/rename/delete/clear, search (`Ctrl/Cmd+K`), import/export (Markdown, JSON, print-to-PDF).
- Light/dark/system theming, responsive layout with a collapsible mobile sidebar, keyboard shortcuts.
- Clean separation of concerns: `api/` (REST layer + adapters), `store/` (Zustand), `hooks/`, `components/`, `services/`, `types/` — no `any`.

## Project Structure

```
src/
  api/            REST client, per-resource modules (chat/health/models/config), backend-shape adapter
  components/     chat/, sidebar/, settings/, common/, ui/ (shadcn primitives)
  config/         constants and defaults
  hooks/          useChat, useHealthCheck, useModels, useTheme, useKeyboardShortcuts, useAutoScroll
  layouts/        AppLayout (sidebar + responsive shell)
  pages/          ChatPage, SettingsPage (lazy-loaded)
  services/       export/import/localStorage helpers
  store/          Zustand stores: config, settings, conversations, chat, dev
  types/          Chat, Config, Settings, Api types
  test/           Vitest setup, MSW handlers/server, test utilities
mock-server/      Minimal Express server implementing /api/health, /api/models, /api/chat (incl. SSE streaming)
```

## Getting Started

Requires Node.js 20+.

```bash
npm install
npm run dev:all   # starts the Vite dev server (5173) AND the bundled mock backend (4000)
```

Open http://localhost:5173 — the default configuration already points at the bundled mock backend, so you can send a message immediately. To run the pieces separately: `npm run dev` and `npm run mock` in two terminals.

### Available scripts

| Script                            | Purpose                                        |
| --------------------------------- | ---------------------------------------------- |
| `npm run dev`                     | Vite dev server                                |
| `npm run mock`                    | Mock RAG backend (Express) on port 4000        |
| `npm run dev:all`                 | Both of the above concurrently                 |
| `npm run build`                   | Type-check (`tsc -b`) and build for production |
| `npm run preview`                 | Preview the production build locally           |
| `npm run test`                    | Run the Vitest suite once                      |
| `npm run test:watch`              | Vitest in watch mode                           |
| `npm run lint` / `lint:fix`       | ESLint                                         |
| `npm run format` / `format:check` | Prettier                                       |
| `npm run typecheck`               | `tsc -b --noEmit`                              |

## Configuring a Real Backend

Open **Settings → Backend** and fill in:

- **Base URL** — e.g. `https://api.company.com`
- **Chat / Health / Models Endpoints** — paths appended to the base URL, e.g. `/api/chat`, `/api/health`, `/api/models`
- **Authentication** — None, Bearer Token, API Key (custom header name + value), or Basic Auth
- **Custom Headers** — add as many `key: value` pairs as needed (e.g. `X-Tenant-ID`)
- **Request Timeout** and **Enable Streaming**

Click **Save Configuration**, then **Test Connection** to verify the health endpoint responds. Everything is stored in `localStorage` (see `src/config/constants.ts` → `STORAGE_KEYS`) — nothing is sent anywhere else.

### Expected request/response shape

```jsonc
// POST {baseUrl}{chatEndpoint}
{
  "message": "...",
  "conversation_id": "...",
  "history": [{ "role": "user" | "assistant" | "system", "content": "..." }]
}
```

```jsonc
// 200 OK
{
  "response": "...",
  "sources": [
    {
      "document_name": "handbook.pdf",
      "page": 3,
      "score": 0.92,
      "snippet": "...",
      "metadata": {
        "title": "...",
        "author": "...",
        "created": "...",
        "chunk_id": "...",
        "collection": "...",
      },
    },
  ],
}
```

For streaming (`?stream=true` appended automatically when streaming is enabled), the backend should respond with `text/event-stream`, emitting `data: {"delta": "...", "sources": [...]}\n\n` chunks and a terminal `data: [DONE]\n\n`. See `mock-server/server.js` for a complete reference implementation.

### Adapting to a different backend schema

If your backend uses different field names (e.g. `answer` instead of `response`, or `text` instead of `snippet`), you only need to edit **one file**: [`src/api/adapters/chatAdapter.ts`](src/api/adapters/chatAdapter.ts). It is the single seam between the UI's internal types (`src/types/chat.ts`) and whatever JSON your backend actually sends — no other component or hook touches raw request/response bodies.

File uploads (PDF/DOCX/TXT/Markdown) are sent as `multipart/form-data` automatically whenever a message includes attachments; see `src/api/chat.ts`.

## Developer Mode

Settings → Advanced → enable **Debug Mode**, then check Settings → Developer to see every request's URL, headers, body, status code, response body, and timing for the current session — useful when wiring up a new backend.

## Testing

```bash
npm run test
```

Vitest + Testing Library + MSW. Coverage focuses on the highest-risk logic: the API client (auth header injection, timeout/network/HTTP error mapping), the backend adapter (including a regression test for a streaming-sources bug), the conversation/config Zustand stores, and the core chat/settings components (`ChatInput`, `MessageBubble`, `BackendConfigForm`).

## Building & Deploying

```bash
npm run build      # outputs static assets to dist/
npm run preview    # sanity-check the production build locally
```

`dist/` is a fully static SPA — deploy it to any static host (Vercel, Netlify, S3+CloudFront, Nginx, etc.) with SPA fallback routing enabled (all paths should serve `index.html`, since routing is client-side via React Router). There are no server-side environment variables to configure at build time — the backend connection is entirely runtime/user-configured through the Settings page and stored in the browser.

If you want to ship a fleet-wide default backend instead of the bundled mock server, change `DEFAULT_API_CONFIG` in `src/config/constants.ts` before building.

### Docker

```bash
docker compose up --build
```

This builds two images and starts both:

- `app` — multi-stage build (`Dockerfile`): compiles the frontend with Node, then serves the static `dist/` output with nginx (`nginx.conf` includes the SPA fallback and long-lived asset caching). Published on **http://localhost:8080**.
- `mock-server` — the bundled demo backend (`mock-server/Dockerfile`), published on **http://localhost:4000**, matching the default configuration so the app works immediately.

To build/run just the frontend image against your own backend:

```bash
docker build -t rag-console .
docker run -p 8080:80 rag-console
```

Then open **http://localhost:8080** and point Settings → Backend at your real API. Note that Docker doesn't change anything about CORS — it's a browser-enforced rule based on origin, so your backend still needs to send `Access-Control-Allow-Origin` for whatever origin the container is served from (see the CORS note above).

## Extending

The architecture is designed so the following can be added without major refactors:

- **Multiple backend profiles** — `ApiConfiguration` already carries `id`/`name`; promote `configStore`'s single `config` to a keyed collection with an `activeId`.
- **WebSocket streaming** — add a `streamChatMessageWs` alongside `streamChatMessage` in `src/api/chat.ts`; `useChat` already isolates the streaming call behind one seam.
- **Additional LLM providers / plugins** — implement a new adapter under `src/api/adapters/` and select it based on `ApiConfiguration`.
- **Voice chat / image generation** — add new message content types to `src/types/chat.ts` and a renderer branch in `MessageBubble`.
