import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GeneralSettings } from '@/components/settings/GeneralSettings'
import { BackendConfigForm } from '@/components/settings/BackendConfigForm'
import { ChatSettings } from '@/components/settings/ChatSettings'
import { AdvancedSettings } from '@/components/settings/AdvancedSettings'
import { DeveloperPanel } from '@/components/settings/DeveloperPanel'

export function SettingsPage() {
  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-1 text-xl font-semibold">Settings</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Configure the backend connection, chat behavior, and preferences.
        </p>

        <Tabs defaultValue="backend">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="backend">Backend</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="developer">Developer</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="pt-4">
            <GeneralSettings />
          </TabsContent>
          <TabsContent value="backend" className="pt-4">
            <BackendConfigForm />
          </TabsContent>
          <TabsContent value="chat" className="pt-4">
            <ChatSettings />
          </TabsContent>
          <TabsContent value="advanced" className="pt-4">
            <AdvancedSettings />
          </TabsContent>
          <TabsContent value="developer" className="pt-4">
            <DeveloperPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
