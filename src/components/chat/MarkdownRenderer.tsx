import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import { CodeBlock } from '@/components/chat/CodeBlock'
import { MermaidBlock } from '@/components/chat/MermaidBlock'
import { flattenText } from '@/utils/flattenText'

const components: Components = {
  pre: ({ children }) => <>{children}</>,
  code: (props) => {
    const { className, children, ...rest } = props
    const match = /language-(\w+)/.exec(className ?? '')

    if (!match) {
      return (
        <code className="rounded bg-muted px-1.5 py-0.5 text-[0.85em] font-mono" {...rest}>
          {children}
        </code>
      )
    }

    const language = match[1]
    const code = flattenText(children).replace(/\n$/, '')

    if (language === 'mermaid') {
      return <MermaidBlock code={code} />
    }

    return (
      <CodeBlock language={language} code={code}>
        {children}
      </CodeBlock>
    )
  },
  a: ({ children, ...rest }) => (
    <a {...rest} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt ?? ''}
      className="my-2 max-w-full rounded-lg border border-border"
      loading="lazy"
    />
  ),
}

interface MarkdownRendererProps {
  content: string
}

function MarkdownRendererImpl({ content }: MarkdownRendererProps) {
  return (
    <div className="prose prose-sm max-w-none break-words prose-neutral dark:prose-invert prose-pre:my-0 prose-pre:bg-transparent prose-pre:p-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlight]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

export const MarkdownRenderer = memo(MarkdownRendererImpl)
