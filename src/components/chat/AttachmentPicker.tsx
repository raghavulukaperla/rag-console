import { useRef } from 'react'
import { toast } from 'sonner'
import { Paperclip, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Attachment } from '@/types/chat'
import { MAX_ATTACHMENT_SIZE_BYTES, SUPPORTED_ATTACHMENT_TYPES } from '@/config/constants'

interface AttachmentPickerProps {
  attachments: Attachment[]
  onChange: (attachments: Attachment[]) => void
}

export function AttachmentPicker({ attachments, onChange }: AttachmentPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''

    const accepted: Attachment[] = []
    for (const file of files) {
      if (!SUPPORTED_ATTACHMENT_TYPES.includes(file.type)) {
        toast.error(`${file.name}: unsupported file type.`)
        continue
      }
      if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
        toast.error(`${file.name}: exceeds the 20MB size limit.`)
        continue
      }
      accepted.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        type: file.type,
        file,
      })
    }
    if (accepted.length > 0) onChange([...attachments, ...accepted])
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label="Attach files"
        onClick={() => inputRef.current?.click()}
      >
        <Paperclip className="size-4" />
      </Button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={SUPPORTED_ATTACHMENT_TYPES.join(',')}
        className="hidden"
        onChange={handleFilesSelected}
      />
      {attachments.map((att) => (
        <span
          key={att.id}
          className="flex items-center gap-1 rounded-md border border-border bg-muted/50 px-2 py-1 text-xs"
        >
          {att.name}
          <button
            type="button"
            aria-label={`Remove ${att.name}`}
            onClick={() => onChange(attachments.filter((a) => a.id !== att.id))}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
    </div>
  )
}
