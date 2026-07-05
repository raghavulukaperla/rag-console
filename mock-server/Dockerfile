# syntax=docker/dockerfile:1
# Standalone image for the bundled demo/mock RAG backend (mock-server/server.js).
# Not meant for production use - it exists so `docker compose up` can demo the full
# app without a real backend, mirroring `npm run dev:all` locally.
FROM node:22-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY mock-server ./mock-server

ENV MOCK_PORT=4000
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:4000/api/health >/dev/null 2>&1 || exit 1

CMD ["node", "mock-server/server.js"]
