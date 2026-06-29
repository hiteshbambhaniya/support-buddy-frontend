import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const statusConfig = {
  open: { label: 'OPEN', className: 'border-red-300 bg-red-50 text-red-700' },
  'in-progress': { label: 'WORKING', className: 'border-purple-300 bg-purple-50 text-purple-700' },
  'pending-business-hours': { label: 'PENDING', className: 'border-orange-300 bg-orange-50 text-orange-700' },
  resolved: { label: 'RESOLVED', className: 'border-emerald-300 bg-emerald-50 text-emerald-700' },
  closed: { label: 'CLOSED', className: 'border-gray-300 bg-gray-100 text-gray-600' },
  spam: { label: 'SPAM', className: 'border-gray-400 bg-gray-100 text-gray-700' },
  new: { label: 'NEW', className: 'border-green-300 bg-green-50 text-green-700' },
}

export default function StatusBadge({ status }) {
  if (!status) return null
  const config = statusConfig[status] || { label: status.toUpperCase(), className: '' }

  return (
    <Badge variant="outline" className={cn('text-[10px] font-bold px-1.5 py-0', config.className)}>
      {config.label}
    </Badge>
  )
}
