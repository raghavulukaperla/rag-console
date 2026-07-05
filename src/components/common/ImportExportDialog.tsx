import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { FileJson, FileText, Printer, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useConversationStore } from '@/store/conversationStore'
import {
  exportConversationAsJson,
  exportConversationAsMarkdown,
  exportConversationAsPdf,
} from '@/services/exportService'
import { parseConversationFile, ImportValidationError } from '@/services/importService'

interface ImportExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ImportExportDialog({ open, onOpenChange }: ImportExportDialogProps) {
  const conversation = useConversationStore((s) => s.getActiveConversation())
  const importConversation = useConversationStore((s) => s.importConversation)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState(false)

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImporting(true)
    try {
      const imported = await parseConversationFile(file)
      importConversation(imported)
      toast.success('Conversation imported successfully.')
      onOpenChange(false)
    } catch (err) {
      const message =
        err instanceof ImportValidationError ? err.message : 'Failed to import the conversation.'
      toast.error(message)
    } finally {
      setImporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import / Export</DialogTitle>
          <DialogDescription>
            Export the current conversation, or import a previously exported one.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="export">
          <TabsList className="w-full">
            <TabsTrigger value="export" className="flex-1">
              Export
            </TabsTrigger>
            <TabsTrigger value="import" className="flex-1">
              Import
            </TabsTrigger>
          </TabsList>

          <TabsContent value="export" className="flex flex-col gap-2 pt-2">
            {!conversation ? (
              <p className="text-sm text-muted-foreground">No active conversation to export.</p>
            ) : (
              <>
                <Button
                  variant="outline"
                  className="justify-start gap-2"
                  onClick={() => exportConversationAsMarkdown(conversation)}
                >
                  <FileText className="size-4" /> Export as Markdown
                </Button>
                <Button
                  variant="outline"
                  className="justify-start gap-2"
                  onClick={() => exportConversationAsJson(conversation)}
                >
                  <FileJson className="size-4" /> Export as JSON
                </Button>
                <Button
                  variant="outline"
                  className="justify-start gap-2"
                  onClick={() => exportConversationAsPdf(conversation)}
                >
                  <Printer className="size-4" /> Export as PDF (print)
                </Button>
              </>
            )}
          </TabsContent>

          <TabsContent value="import" className="flex flex-col gap-2 pt-2">
            <p className="text-sm text-muted-foreground">
              Select a JSON file previously exported from RAG Console to restore it as a new
              conversation.
            </p>
            <Button
              variant="outline"
              className="justify-start gap-2"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-4" /> {importing ? 'Importing…' : 'Choose JSON file'}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleFileSelected}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
