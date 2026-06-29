import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const priorityConfig = {
  High: { variant: 'destructive', className: '' },
  Medium: { variant: 'outline', className: 'border-yellow-300 bg-yellow-50 text-yellow-800' },
  Low: { variant: 'outline', className: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
}

export default function PriorityBadge({ priority }) {
  if (!priority) return null
  const config = priorityConfig[priority] || { variant: 'secondary', className: '' }

  return (
    <Badge variant={config.variant} className={cn('text-xs', config.className)}>
      {priority}
    </Badge>
  )
}
