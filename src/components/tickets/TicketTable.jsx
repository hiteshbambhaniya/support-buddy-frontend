import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTicketStore } from '@/store/ticketStore'
import { useUIStore } from '@/store/uiStore'
import { Checkbox } from '@/components/ui/checkbox'
import StatusBadge from '@/components/ui/StatusBadge'
import PriorityBadge from '@/components/ui/PriorityBadge'
import SLATimer from '@/components/ui/SLATimer'
import Avatar from '@/components/ui/Avatar'
import ColorTag from '@/components/ui/ColorTag'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { timeAgo } from '@/utils/helpers'

export default function TicketTable() {
  const { tickets, selectedIds, selectAll, clearSelection } = useTicketStore()
  const allSelected = tickets.length > 0 && selectedIds.length === tickets.length

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="w-10 p-3">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(checked) => checked ? selectAll() : clearSelection()}
                  aria-label="Select all"
                />
              </th>
              <th className="text-left p-3 text-xs font-medium text-muted-foreground w-[90px]">Status</th>
              <th className="text-left p-3 text-xs font-medium text-muted-foreground w-[90px]">Changed</th>
              <th className="text-left p-3 text-xs font-medium text-muted-foreground w-[160px]">User</th>
              <th className="text-left p-3 text-xs font-medium text-muted-foreground">Ticket</th>
              <th className="text-left p-3 text-xs font-medium text-muted-foreground w-[70px]">Source</th>
              <th className="text-right p-3 text-xs font-medium text-muted-foreground w-[100px]">SLA</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <TicketRow key={ticket._id} ticket={ticket} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const TicketRow = memo(function TicketRow({ ticket }) {
  const { selectedIds, toggleSelect } = useTicketStore()
  const { openTab } = useUIStore()
  const navigate = useNavigate()
  const isSelected = selectedIds.includes(ticket._id)

  const handleClick = () => {
    openTab(ticket)
    navigate(`/tickets/${ticket._id}`)
  }

  return (
    <tr
      className={cn(
        'border-b hover:bg-accent/30 cursor-pointer transition-colors',
        isSelected && 'bg-accent/20'
      )}
      onClick={handleClick}
    >
      <td className="p-3" onClick={(e) => e.stopPropagation()}>
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => toggleSelect(ticket._id)}
          aria-label={`Select ${ticket.token}`}
        />
      </td>
      <td className="p-3">
        <StatusBadge status={ticket.status} />
      </td>
      <td className="p-3">
        <span className="text-xs text-muted-foreground">{timeAgo(ticket.createdAt)}</span>
      </td>
      <td className="p-3">
        <div className="flex items-center gap-2">
          <Avatar name={ticket.clientName} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-medium truncate">{ticket.clientName}</p>
            <p className="text-[10px] text-muted-foreground truncate">{ticket.clientEmail}</p>
          </div>
        </div>
      </td>
      <td className="p-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-medium text-xs truncate max-w-[300px]">{ticket.subject}</span>
          </div>
          <p className="text-[11px] text-muted-foreground truncate max-w-[400px] mt-0.5">
            {ticket.body ? ticket.body.substring(0, 80) + (ticket.body.length > 80 ? '...' : '') : ''}
          </p>
          <div className="flex items-center gap-1 mt-1 flex-wrap">
            {ticket.assignedTo && (
              <Badge variant="outline" className="text-[9px] h-4 px-1">
                {ticket.assignedTo.name}
              </Badge>
            )}
            {ticket.tags?.map(tag => (
              <ColorTag key={tag} tag={tag} />
            ))}
            {ticket.isSpam && (
              <Badge variant="destructive" className="text-[9px] h-4 px-1">Spam</Badge>
            )}
          </div>
        </div>
      </td>
      <td className="p-3">
        <span className="text-[10px] text-muted-foreground capitalize">{ticket.source}</span>
      </td>
      <td className="p-3 text-right">
        <SLATimer deadline={ticket.slaDeadline} />
      </td>
    </tr>
  )
})
