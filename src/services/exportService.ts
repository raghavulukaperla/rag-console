import type { Conversation } from '@/types/chat'
import { downloadTextFile } from '@/utils/download'

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'conversation'
  )
}

export function conversationToMarkdown(conversation: Conversation): string {
  const lines: string[] = [`# ${conversation.title}`, '']
  for (const message of conversation.messages) {
    const speaker =
      message.role === 'user' ? 'User' : message.role === 'assistant' ? 'Assistant' : 'System'
    lines.push(
      `### ${speaker} — ${new Date(message.createdAt).toLocaleString()}`,
      '',
      message.content,
      ''
    )
    if (message.sources && message.sources.length > 0) {
      lines.push('**Sources:**')
      for (const source of message.sources) {
        lines.push(`- ${source.documentName}${source.page ? ` (page ${source.page})` : ''}`)
      }
      lines.push('')
    }
  }
  return lines.join('\n')
}

export function exportConversationAsMarkdown(conversation: Conversation): void {
  downloadTextFile(
    `${slugify(conversation.title)}.md`,
    conversationToMarkdown(conversation),
    'text/markdown'
  )
}

export function exportConversationAsJson(conversation: Conversation): void {
  downloadTextFile(
    `${slugify(conversation.title)}.json`,
    JSON.stringify(conversation, null, 2),
    'application/json'
  )
}

/** Opens a print-styled view of the conversation and invokes the browser print dialog (save-as-PDF). */
export function exportConversationAsPdf(conversation: Conversation): void {
  const printWindow = window.open('', '_blank', 'width=800,height=1000')
  if (!printWindow) return

  const body = conversation.messages
    .map((m) => {
      const speaker = m.role === 'user' ? 'User' : m.role === 'assistant' ? 'Assistant' : 'System'
      const escaped = m.content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      return `<section><h3>${speaker}</h3><pre>${escaped}</pre></section>`
    })
    .join('\n')

  printWindow.document.write(`<!doctype html>
<html>
<head>
<title>${conversation.title}</title>
<style>
  body { font-family: ui-sans-serif, system-ui, sans-serif; max-width: 800px; margin: 2rem auto; color: #111; }
  h1 { font-size: 1.5rem; }
  h3 { font-size: 0.9rem; text-transform: uppercase; color: #555; margin-bottom: 0.25rem; }
  pre { white-space: pre-wrap; font-family: inherit; margin: 0 0 1.5rem; line-height: 1.5; }
  section { border-bottom: 1px solid #eee; padding-bottom: 1rem; margin-bottom: 1rem; }
</style>
</head>
<body>
<h1>${conversation.title}</h1>
${body}
</body>
</html>`)
  printWindow.document.close()
  printWindow.focus()
  printWindow.onload = () => printWindow.print()
}
