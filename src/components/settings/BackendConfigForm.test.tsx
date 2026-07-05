import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BackendConfigForm } from '@/components/settings/BackendConfigForm'
import { useConfigStore } from '@/store/configStore'
import { DEFAULT_API_CONFIG } from '@/config/constants'

function renderWithProviders() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <BackendConfigForm />
    </QueryClientProvider>
  )
}

beforeEach(() => {
  useConfigStore.setState({ config: DEFAULT_API_CONFIG })
})

describe('BackendConfigForm', () => {
  it('pre-fills fields from the current stored configuration', () => {
    renderWithProviders()
    expect(screen.getByLabelText(/base url/i)).toHaveValue(DEFAULT_API_CONFIG.baseUrl)
    expect(screen.getByLabelText(/chat endpoint/i)).toHaveValue(DEFAULT_API_CONFIG.chatEndpoint)
  })

  it('saves an edited base URL to the config store', async () => {
    const user = userEvent.setup()
    renderWithProviders()

    const baseUrlInput = screen.getByLabelText(/base url/i)
    await user.clear(baseUrlInput)
    await user.type(baseUrlInput, 'https://api.example.com')
    await user.click(screen.getByRole('button', { name: /save configuration/i }))

    expect(useConfigStore.getState().config.baseUrl).toBe('https://api.example.com')
  })

  it('reveals the bearer token field only after Bearer auth is selected', async () => {
    const user = userEvent.setup()
    renderWithProviders()
    expect(screen.queryByLabelText(/bearer token/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: /authentication type/i }))
    await user.click(await screen.findByRole('option', { name: /bearer token/i }))

    expect(await screen.findByLabelText(/bearer token/i)).toBeInTheDocument()
  })
})
