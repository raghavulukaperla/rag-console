import { Controller } from 'react-hook-form'
import type { Control, UseFieldArrayReturn, UseFormRegister } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import type { ApiConfigurationFormValues } from '@/api/config'

interface CustomHeadersEditorProps {
  fieldArray: UseFieldArrayReturn<ApiConfigurationFormValues, 'customHeaders'>
  register: UseFormRegister<ApiConfigurationFormValues>
  control: Control<ApiConfigurationFormValues>
}

export function CustomHeadersEditor({ fieldArray, register, control }: CustomHeadersEditorProps) {
  const { fields, append, remove } = fieldArray

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">Custom Headers</label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1"
          onClick={() => append({ id: crypto.randomUUID(), key: '', value: '', enabled: true })}
        >
          <Plus className="size-3.5" /> Add header
        </Button>
      </div>

      {fields.length === 0 && (
        <p className="text-xs text-muted-foreground">No custom headers configured.</p>
      )}

      {fields.map((field, index) => (
        <div key={field.id} className="flex items-center gap-2">
          <Controller
            control={control}
            name={`customHeaders.${index}.enabled`}
            render={({ field: { value, onChange } }) => (
              <Checkbox checked={value} onCheckedChange={onChange} aria-label="Enable header" />
            )}
          />
          <Input
            placeholder="X-Client-ID"
            {...register(`customHeaders.${index}.key`)}
            className="flex-1"
          />
          <Input
            placeholder="value"
            {...register(`customHeaders.${index}.value`)}
            className="flex-1"
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label="Remove header"
            onClick={() => remove(index)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ))}
    </div>
  )
}
