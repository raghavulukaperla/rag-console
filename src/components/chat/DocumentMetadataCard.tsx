import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import type { DocumentMetadata } from '@/types/chat'
import { cn } from '@/lib/utils'

const LABELS: Record<string, string> = {
  title: 'Title',
  author: 'Author',
  created: 'Created',
  chunkId: 'Chunk ID',
  collection: 'Collection',
}

export function DocumentMetadataCard({ metadata }: { metadata: DocumentMetadata }) {
  const [open, setOpen] = useState(false)
  const entries = Object.entries(metadata).filter(([, v]) => v !== undefined && v !== '')

  if (entries.length === 0) return null

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="mt-2 rounded-md border border-border bg-muted/40"
    >
      <CollapsibleTrigger className="flex w-full items-center justify-between px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        Document metadata
        <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} />
      </CollapsibleTrigger>
      <CollapsibleContent className="grid grid-cols-2 gap-x-4 gap-y-1 px-3 pb-2 text-xs">
        {entries.map(([key, value]) => (
          <div key={key} className="flex flex-col">
            <span className="text-muted-foreground">{LABELS[key] ?? key}</span>
            <span className="truncate font-mono" title={value}>
              {value}
            </span>
          </div>
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}
