import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Settings, BarChart3, Users, Clock, FileText } from 'lucide-react'
import TemporalConfigurator from '@/components/admin/TemporalConfigurator'
import CannedResponseManager from '@/components/admin/CannedResponseManager'
import StatsPanel from '@/components/admin/StatsPanel'
import CustomerManager from '@/components/admin/CustomerManager'

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-1">
      {/* Page header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Settings className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage workspace statistics, customers, business hours and templates
          </p>
        </div>
      </div>

      <Tabs defaultValue="stats" className="space-y-6">
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-lg bg-muted p-1">
          <TabsTrigger value="stats" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Statistics
          </TabsTrigger>
          <TabsTrigger value="customers" className="gap-2">
            <Users className="h-4 w-4" />
            Customers
          </TabsTrigger>
          <TabsTrigger value="temporal" className="gap-2">
            <Clock className="h-4 w-4" />
            Business Hours
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2">
            <FileText className="h-4 w-4" />
            Canned Responses
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stats" className="focus-visible:outline-none">
          <StatsPanel />
        </TabsContent>

        <TabsContent value="customers" className="focus-visible:outline-none">
          <CustomerManager />
        </TabsContent>

        <TabsContent value="temporal" className="focus-visible:outline-none">
          <TemporalConfigurator />
        </TabsContent>

        <TabsContent value="templates" className="focus-visible:outline-none">
          <CannedResponseManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}
