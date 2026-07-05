import { useEffect, useId, useRef, useState } from 'react'

let initialized = false
async function loadMermaid() {
  const { default: mermaid } = await import('mermaid')
  if (!initialized) {
    mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' })
    initialized = true
  }
  return mermaid
}

interface MermaidBlockProps {
  code: string
}

export function MermaidBlock({ code }: MermaidBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const rawId = useId().replace(/:/g, '')

  useEffect(() => {
    let cancelled = false

    loadMermaid()
      .then((mermaid) => mermaid.render(`mermaid-${rawId}`, code))
      .then(({ svg }) => {
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to render diagram.')
      })

    return () => {
      cancelled = true
    }
  }, [code, rawId])

  if (error) {
    return (
      <div className="my-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
        <p className="mb-1 font-medium">Mermaid diagram failed to render</p>
        <pre className="overflow-x-auto whitespace-pre-wrap">{code}</pre>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="my-3 flex justify-center overflow-x-auto rounded-lg bg-white p-3 [&_svg]:max-w-full" />
  )
}
