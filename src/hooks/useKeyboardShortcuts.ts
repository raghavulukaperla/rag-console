import { useEffect } from 'react'

interface KeyboardShortcutHandlers {
  onSearch?: () => void
  onNewChat?: () => void
  onStopGeneration?: () => void
}

export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isModifier = e.metaKey || e.ctrlKey

      if (isModifier && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        handlers.onSearch?.()
        return
      }
      if (isModifier && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        handlers.onNewChat?.()
        return
      }
      if (e.key === 'Escape') {
        handlers.onStopGeneration?.()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handlers])
}
