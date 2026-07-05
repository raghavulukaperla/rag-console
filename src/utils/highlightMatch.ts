import { Fragment, createElement } from 'react'
import type { ReactNode } from 'react'

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function highlightMatch(text: string, query: string): ReactNode {
  const trimmed = query.trim()
  if (!trimmed) return text

  const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, 'gi'))
  return createElement(
    Fragment,
    null,
    parts.map((part, i) =>
      part.toLowerCase() === trimmed.toLowerCase()
        ? createElement(
            'mark',
            { key: i, className: 'rounded-sm bg-yellow-300/60 text-inherit dark:bg-yellow-500/40' },
            part
          )
        : part
    )
  )
}
