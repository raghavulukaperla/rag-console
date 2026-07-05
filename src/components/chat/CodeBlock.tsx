import { useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { downloadTextFile } from '@/utils/download'

const EXTENSION_BY_LANGUAGE: Record<string, string> = {
  javascript: 'js',
  typescript: 'ts',
  tsx: 'tsx',
  jsx: 'jsx',
  python: 'py',
  bash: 'sh',
  shell: 'sh',
  json: 'json',
  yaml: 'yml',
  markdown: 'md',
  html: 'html',
  css: 'css',
  sql: 'sql',
}

interface CodeBlockProps {
  language: string
  code: string
  children: ReactNode
}

export function CodeBlock({ language, code, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function handleDownload() {
    const ext = EXTENSION_BY_LANGUAGE[language] ?? 'txt'
    downloadTextFile(`snippet.${ext}`, code, 'text/plain')
  }

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 text-sm">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5">
        <span className="text-xs font-medium text-zinc-400">{language || 'text'}</span>
        <div className="flex items-center gap-1">
          <Button
            size="icon-xs"
            variant="ghost"
            className="text-zinc-400 hover:text-zinc-100"
            onClick={handleDownload}
            aria-label="Download code"
          >
            <Download className="size-3.5" />
          </Button>
          <Button
            size="icon-xs"
            variant="ghost"
            className="text-zinc-400 hover:text-zinc-100"
            onClick={handleCopy}
            aria-label="Copy code"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </Button>
        </div>
      </div>
      <pre className="overflow-x-auto p-3">
        <code className={`hljs language-${language}`}>{children}</code>
      </pre>
    </div>
  )
}
