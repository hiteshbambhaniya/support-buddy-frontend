import { useTicketStore } from '@/store/ticketStore'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Download, ArrowUpDown } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/utils/api'

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'slaDeadline:asc', label: 'SLA: most urgent' },
  { value: 'priority:desc', label: 'Priority: high → low' },
]

export default function TicketFilters() {
  const { filters, setFilters } = useTicketStore()
  const { user } = useAuthStore()

  const sortValue = `${filters.sort || 'createdAt'}:${filters.order || 'desc'}`

  const handleExport = async () => {
    try {
      const params = {}
      if (filters.status) params.status = filters.status
      if (filters.department) params.department = filters.department
      if (filters.priority) params.priority = filters.priority
      const res = await api.get('/admin/export', { params, responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `tickets-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Exported')
    } catch { toast.error('Export failed') }
  }

  const handleSort = (value) => {
    const [sort, order] = value.split(':')
    setFilters({ sort, order })
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="flex items-center gap-1 text-muted-foreground mr-1">
        <ArrowUpDown className="h-3.5 w-3.5" />
        <span className="text-xs font-medium">Sort</span>
      </div>

      <Select value={sortValue} onValueChange={handleSort}>
        <SelectTrigger className="w-[170px] h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{SORT_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
      </Select>

      {user?.role === 'admin' && (
        <div className="ml-auto flex items-center gap-1.5">
          <Separator orientation="vertical" className="h-6" />
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handleExport}>
            <Download className="h-3.5 w-3.5 mr-1" />Export CSV
          </Button>
        </div>
      )}
    </div>
  )
}
