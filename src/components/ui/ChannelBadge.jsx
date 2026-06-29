import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Mail, Globe } from 'lucide-react'

export default function ChannelBadge({ source }) {
  if (source === 'email') {
    return (
      <Badge variant="outline" className={cn('text-xs gap-1 border-blue-300 bg-blue-50 text-blue-700')}>
        <Mail className="h-3 w-3" />
        Email
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className={cn('text-xs gap-1 border-emerald-300 bg-emerald-50 text-emerald-700')}>
      <Globe className="h-3 w-3" />
      Portal
    </Badge>
  )
}
