import { describe, expect, it } from 'vitest'
import { http, HttpResponse, delay } from 'msw'
import { server } from '@/test/mswServer'
import { buildHeaders, buildUrl, rawRequest, requestJson } from '@/api/client'
import { buildTestConfig } from '@/test/testUtils'
import { ApiError } from '@/types/api'

describe('buildUrl', () => {
  it('joins base url and endpoint path, normalizing slashes', () => {
    expect(buildUrl(buildTestConfig({ baseUrl: 'http://localhost:4000/' }), '/api/chat')).toBe(
      'http://localhost:4000/api/chat'
    )
    expect(buildUrl(buildTestConfig({ baseUrl: 'http://localhost:4000' }), 'api/chat')).toBe(
      'http://localhost:4000/api/chat'
    )
  })
})

describe('buildHeaders', () => {
  it('adds no Authorization header when authType is none', () => {
    const headers = buildHeaders(buildTestConfig({ authType: 'none' }))
    expect(headers.Authorization).toBeUndefined()
  })

  it('adds a Bearer token header', () => {
    const headers = buildHeaders(
      buildTestConfig({
        authType: 'bearer',
        credentials: { ...buildTestConfig().credentials, bearerToken: 'abc123' },
      })
    )
    expect(headers.Authorization).toBe('Bearer abc123')
  })

  it('adds a custom-named API key header', () => {
    const headers = buildHeaders(
      buildTestConfig({
        authType: 'apiKey',
        credentials: {
          ...buildTestConfig().credentials,
          apiKeyHeaderName: 'X-Custom-Key',
          apiKeyValue: 'secret',
        },
      })
    )
    expect(headers['X-Custom-Key']).toBe('secret')
  })

  it('adds a Basic auth header encoded as base64', () => {
    const headers = buildHeaders(
      buildTestConfig({
        authType: 'basic',
        credentials: {
          ...buildTestConfig().credentials,
          basicUsername: 'user',
          basicPassword: 'pass',
        },
      })
    )
    expect(headers.Authorization).toBe(`Basic ${btoa('user:pass')}`)
  })

  it('only includes enabled custom headers', () => {
    const headers = buildHeaders(
      buildTestConfig({
        customHeaders: [
          { id: '1', key: 'X-Enabled', value: 'yes', enabled: true },
          { id: '2', key: 'X-Disabled', value: 'no', enabled: false },
        ],
      })
    )
    expect(headers['X-Enabled']).toBe('yes')
    expect(headers['X-Disabled']).toBeUndefined()
  })
})

describe('requestJson / rawRequest error handling', () => {
  it('throws a typed ApiError with status on a 401 response', async () => {
    const config = buildTestConfig({ healthEndpoint: '/api/unauthorized' })
    await expect(
      rawRequest({ method: 'GET', path: config.healthEndpoint, config })
    ).rejects.toMatchObject({
      kind: 'http',
      status: 401,
    })
  })

  it('throws a network ApiError when the server is unreachable', async () => {
    server.use(http.get('http://localhost:9/api/chat', () => HttpResponse.error()))
    const config = buildTestConfig({ baseUrl: 'http://localhost:9', chatEndpoint: '/api/chat' })
    const err = await requestJson({ method: 'GET', path: config.chatEndpoint, config }).catch(
      (e: unknown) => e
    )
    expect(err).toBeInstanceOf(ApiError)
    expect((err as ApiError).kind).toBe('network')
  })

  it('throws a timeout ApiError when the request exceeds timeoutMs', async () => {
    server.use(
      http.get('http://localhost:4000/api/slow', async () => {
        await delay(50)
        return HttpResponse.json({ ok: true })
      })
    )
    const config = buildTestConfig({ timeoutMs: 1000, healthEndpoint: '/api/slow' })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const shortTimeoutConfig = { ...config, timeoutMs: 1 } as any
    const err = await rawRequest({
      method: 'GET',
      path: shortTimeoutConfig.healthEndpoint,
      config: shortTimeoutConfig,
    }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect((err as ApiError).kind).toBe('timeout')
  })

  it('parses a successful JSON response', async () => {
    const config = buildTestConfig()
    const result = await requestJson<{ status: string }>({
      method: 'GET',
      path: config.healthEndpoint,
      config,
    })
    expect(result.status).toBe('ok')
  })
})
