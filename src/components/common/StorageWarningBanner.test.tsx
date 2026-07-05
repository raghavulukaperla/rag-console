import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StorageWarningBanner } from '@/components/common/StorageWarningBanner'
import { useStorageHealthStore } from '@/store/storageHealthStore'

describe('StorageWarningBanner', () => {
  it('renders nothing when storage is healthy', () => {
    useStorageHealthStore.setState({ quotaExceeded: false })
    const { container } = render(<StorageWarningBanner />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a warning when the quota has been exceeded, and can be dismissed', async () => {
    const user = userEvent.setup()
    useStorageHealthStore.setState({ quotaExceeded: true })
    render(<StorageWarningBanner />)

    expect(screen.getByText(/browser storage is full/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /dismiss storage warning/i }))
    expect(useStorageHealthStore.getState().quotaExceeded).toBe(false)
  })
})
