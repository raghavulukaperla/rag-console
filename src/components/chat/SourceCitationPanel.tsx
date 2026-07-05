import { useState } from 'react'
import { ChevronDown, FileText } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Badge } from '@/components/ui/badge'
import { DocumentMetadataCard } from '@/components/chat/DocumentMetadataCard'
import type { Source } from '@/types/chat'
import { cn } from '@/lib/utils'

function CitationCard({ source, index }: { source: Source; index: number }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Collapsible
      open={expanded}
      onOpenChange={setExpanded}
      className="rounded-lg border border-border bg-card"
    >
      <CollapsibleTrigger className="flex w-full items-start gap-2 p-2.5 text-left">
        <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium">
              [{index + 1}] {source.documentName}
            </span>
            {source.page !== undefined && (
              <Badge variant="secondary" className="shrink-0 text-xs">
                p.{source.page}
              </Badge>
            )}
            {source.score !== undefined && (
              <Badge variant="outline" className="shrink-0 text-xs">
                {Math.round(source.score * 100)}% match
              </Badge>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{source.snippet}</p>
        </div>
        <ChevronDown
          className={cn(
            'mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform',
            expanded && 'rotate-180'
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-2.5 pb-2.5">
        <p className="whitespace-pre-wrap rounded-md bg-muted/50 p-2 text-xs">{source.snippet}</p>
        {source.metadata && <DocumentMetadataCard metadata={source.metadata} />}
      </CollapsibleContent>
    </Collapsible>
  )
}

export function SourceCitationPanel({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null

  return (
    <div className="mt-2 flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">
        {sources.length} source{sources.length > 1 ? 's' : ''}
      </span>
      {sources.map((source, i) => (
        <CitationCard key={source.id} source={source} index={i} />
      ))}
    </div>
  )
}
