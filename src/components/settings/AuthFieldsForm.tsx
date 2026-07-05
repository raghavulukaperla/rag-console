import { Controller } from 'react-hook-form'
import type { Control, UseFormRegister } from 'react-hook-form'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { ApiConfigurationFormValues } from '@/api/config'

const AUTH_OPTIONS: { value: ApiConfigurationFormValues['authType']; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'bearer', label: 'Bearer Token' },
  { value: 'apiKey', label: 'API Key' },
  { value: 'basic', label: 'Basic Auth' },
]

interface AuthFieldsFormProps {
  control: Control<ApiConfigurationFormValues>
  register: UseFormRegister<ApiConfigurationFormValues>
  authType: ApiConfigurationFormValues['authType']
}

export function AuthFieldsForm({ control, register, authType }: AuthFieldsFormProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label>Authentication Type</Label>
        <Controller
          control={control}
          name="authType"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full" aria-label="Authentication Type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AUTH_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      {authType === 'bearer' && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bearerToken">Bearer Token</Label>
          <Input
            id="bearerToken"
            type="password"
            autoComplete="off"
            {...register('credentials.bearerToken')}
          />
        </div>
      )}

      {authType === 'apiKey' && (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="apiKeyHeaderName">Header Name</Label>
            <Input id="apiKeyHeaderName" {...register('credentials.apiKeyHeaderName')} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="apiKeyValue">API Key</Label>
            <Input
              id="apiKeyValue"
              type="password"
              autoComplete="off"
              {...register('credentials.apiKeyValue')}
            />
          </div>
        </div>
      )}

      {authType === 'basic' && (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="basicUsername">Username</Label>
            <Input
              id="basicUsername"
              autoComplete="off"
              {...register('credentials.basicUsername')}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="basicPassword">Password</Label>
            <Input
              id="basicPassword"
              type="password"
              autoComplete="off"
              {...register('credentials.basicPassword')}
            />
          </div>
        </div>
      )}
    </div>
  )
}
