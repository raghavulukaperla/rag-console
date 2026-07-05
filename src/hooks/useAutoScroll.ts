import { useEffect, useRef, useState } from 'react'

const BOTTOM_THRESHOLD_PX = 80

/**
 * Keeps a scroll container pinned to the bottom while new content streams in,
 * but stops auto-scrolling once the user scrolls up to read earlier messages.
 */
export function useAutoScroll<T>(dependency: T, enabled: boolean) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    function onScroll() {
      if (!el) return
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
      setIsAtBottom(distanceFromBottom < BOTTOM_THRESHOLD_PX)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!enabled || !isAtBottom) return
    const el = containerRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [dependency, enabled, isAtBottom])

  function scrollToBottom() {
    const el = containerRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
    setIsAtBottom(true)
  }

  return { containerRef, isAtBottom, scrollToBottom }
}
