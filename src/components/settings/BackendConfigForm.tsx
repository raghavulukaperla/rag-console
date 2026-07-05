import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AuthFieldsForm } from '@/components/settings/AuthFieldsForm'
import { CustomHeadersEditor } from '@/components/settings/CustomHeadersEditor'
import { TestConnectionButton } from '@/components/settings/TestConnectionButton'
import { useConfigStore } from '@/store/configStore'
import { apiConfigurationSchema } from '@/api/config'
import type { ApiConfigurationFormValues } from '@/api/config'

export function BackendConfigForm() {
  const config = useConfigStore((s) => s.config)
  const setConfig = useConfigStore((s) => s.setConfig)

  const {
    register,
    control,
    handleSubmit,
    watch,
    getValues,
    formState: { errors, isDirty },
  } = useForm<ApiConfigurationFormValues>({
    resolver: zodResolver(apiConfigurationSchema),
    defaultValues: config,
  })

  const fieldArray = useFieldArray({ control, name: 'customHeaders' })
  const authType = watch('authType')
  const chatRequestMethod = watch('chatRequestMethod')
  const chatResponseFormat = watch('chatResponseFormat')
  const streamingUnsupported = chatRequestMethod === 'GET' || chatResponseFormat === 'text'

  function onSubmit(values: ApiConfigurationFormValues) {
    setConfig(values)
    toast.success('Backend configuration saved.')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="baseUrl">Base URL</Label>
        <Input id="baseUrl" placeholder="http://localhost:8000" {...register('baseUrl')} />
        {errors.baseUrl && <p className="text-xs text-destructive">{errors.baseUrl.message}</p>}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="chatEndpoint">Chat Endpoint</Label>
          <Input id="chatEndpoint" placeholder="/api/chat" {...register('chatEndpoint')} />
          {errors.chatEndpoint && (
            <p className="text-xs text-destructive">{errors.chatEndpoint.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="healthEndpoint">Health Endpoint</Label>
          <Input id="healthEndpoint" placeholder="/api/health" {...register('healthEndpoint')} />
          {errors.healthEndpoint && (
            <p className="text-xs text-destructive">{errors.healthEndpoint.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="modelsEndpoint">Models Endpoint (optional)</Label>
          <Input id="modelsEndpoint" placeholder="/api/models" {...register('modelsEndpoint')} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-md border border-border p-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label>Chat Request Method</Label>
          <Controller
            control={control}
            name="chatRequestMethod"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full" aria-label="Chat Request Method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="POST">POST (JSON body)</SelectItem>
                  <SelectItem value="GET">GET (query param)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        {chatRequestMethod === 'GET' && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="chatMessageParam">Message Query Param</Label>
            <Input id="chatMessageParam" placeholder="query" {...register('chatMessageParam')} />
            {errors.chatMessageParam && (
              <p className="text-xs text-destructive">{errors.chatMessageParam.message}</p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label>Response Format</Label>
          <Controller
            control={control}
            name="chatResponseFormat"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full" aria-label="Response Format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="json">JSON ({'{ response, sources }'})</SelectItem>
                  <SelectItem value="text">Plain text</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <p className="col-span-full text-xs text-muted-foreground">
          Most REST RAG backends use POST + JSON. Choose GET + a query param name if your endpoint looks like{' '}
          <code className="rounded bg-muted px-1">GET /path?query=...</code>, and Plain text if it returns the
          answer as raw text instead of <code className="rounded bg-muted px-1">{'{ response, sources }'}</code>.
        </p>
      </div>

      <Separator />

      <AuthFieldsForm control={control} register={register} authType={authType} />

      <Separator />

      <CustomHeadersEditor fieldArray={fieldArray} register={register} control={control} />

      <Separator />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="timeoutMs">Request Timeout (ms)</Label>
          <Input
            id="timeoutMs"
            type="number"
            step={500}
            {...register('timeoutMs', { valueAsNumber: true })}
          />
          {errors.timeoutMs && (
            <p className="text-xs text-destructive">{errors.timeoutMs.message}</p>
          )}
        </div>
        <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
          <div>
            <Label htmlFor="streamingEnabled">Enable Streaming</Label>
            <p className="text-xs text-muted-foreground">
              {streamingUnsupported
                ? "Not applicable for GET/plain-text backends — the full answer is fetched at once regardless of this setting."
                : 'Stream tokens as they arrive (SSE)'}
            </p>
          </div>
          <Controller
            control={control}
            name="streamingEnabled"
            render={({ field }) => (
              <Switch
                id="streamingEnabled"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit">Save Configuration</Button>
        <TestConnectionButton getConfig={() => ({ ...config, ...getValues() })} />
      </div>

      {isDirty && (
        <p className="text-xs text-amber-600 dark:text-amber-400">You have unsaved changes.</p>
      )}
    </form>
  )
}
