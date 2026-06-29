import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useTicketStore } from '@/store/ticketStore'
import PriorityBadge from '@/components/ui/PriorityBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import SLATimer from '@/components/ui/SLATimer'
import Avatar from '@/components/ui/Avatar'
import ColorTag from '@/components/ui/ColorTag'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { timeAgo } from '@/utils/helpers'

const TicketListItem = memo(function TicketListItem({ ticket }) {
  const { selectedIds, toggleSelect } = useTicketStore()
  const isSelected = selectedIds.includes(ticket._id)

  return (
    <div className="flex items-start gap-2">
      <div className="pt-4" onClick={(e) => { e.preventDefault(); toggleSelect(ticket._id) }}>
        <Checkbox checked={isSelected} aria-label={`Select ${ticket.token}`} />
      </div>
      <Link to={`/tickets/${ticket._id}`} className="block flex-1 group">
        <Card className={cn('transition-all group-hover:border-primary/30', isSelected && 'border-primary/50 bg-accent/20')}>
          <CardContent className="p-3">
            <div className="flex items-start gap-3">
              <Avatar name={ticket.clientName} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                  <StatusBadge status={ticket.status} />
                  <span className="text-xs font-mono text-primary font-medium">{ticket.token}</span>
                  <PriorityBadge priority={ticket.priority} />
                  {ticket.assignedTo && <Badge variant="outline" className="text-[9px] h-4">{ticket.assignedTo.name}</Badge>}
                </div>
                <h3 className="text-sm font-medium text-foreground truncate">{ticket.subject}</h3>
                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span className="text-xs text-muted-foreground">{ticket.clientName}</span>
                  <span className="text-xs text-muted-foreground">—</span>
                  <span className="text-xs text-muted-foreground">{ticket.clientEmail}</span>
                  {ticket.tags?.map(tag => <ColorTag key={tag} tag={tag} />)}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-xs text-muted-foreground">{timeAgo(ticket.createdAt)}</span>
                <SLATimer deadline={ticket.slaDeadline} />
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </div>
  )
})

export default TicketListItem
