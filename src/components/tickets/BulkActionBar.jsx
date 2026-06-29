import { useTicketStore } from '@/store/ticketStore'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { CheckCircle, Ban, ArrowRightLeft, Tag, X, MoreHorizontal, Archive } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/utils/api'

export default function BulkActionBar() {
  const { selectedIds, clearSelection } = useTicketStore()

  if (selectedIds.length === 0) return null

  const performBulk = async (action, value) => {
    try {
      await api.post('/tickets/bulk', { ticketIds: selectedIds, action, value })
      toast.success(`${action} applied to ${selectedIds.length} ticket(s)`)
      clearSelection()
      window.location.reload()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border bg-accent/40 px-3 py-2 animate-in fade-in slide-in-from-top-1 duration-150">
      <span className="text-xs font-medium">
        {selectedIds.length} selected
      </span>

      <Separator orientation="vertical" className="h-5" />

      <Button variant="outline" size="sm" className="h-7 text-xs bg-background" onClick={() => performBulk('resolve')}>
        <CheckCircle className="h-3.5 w-3.5 mr-1" />Resolve
      </Button>

      <Button variant="outline" size="sm" className="h-7 text-xs bg-background" onClick={() => performBulk('spam')}>
        <Ban className="h-3.5 w-3.5 mr-1" />Spam
      </Button>

      <Button variant="outline" size="sm" className="h-7 text-xs bg-background" onClick={() => performBulk('transfer', 'Support Ops')}>
        <ArrowRightLeft className="h-3.5 w-3.5 mr-1" />Transfer
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-7 text-xs bg-background">
            <MoreHorizontal className="h-3.5 w-3.5 mr-1" />More
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => performBulk('close')}>
            <Archive className="h-3.5 w-3.5 mr-2" />Close selected
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => performBulk('tag', 'Follow-up')}>
            <Tag className="h-3.5 w-3.5 mr-2" />Add "Follow-up" tag
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => performBulk('tag', 'Presale')}>
            <Tag className="h-3.5 w-3.5 mr-2" />Add "Presale" tag
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        variant="ghost"
        size="sm"
        className="h-7 text-xs ml-auto text-muted-foreground"
        onClick={clearSelection}
      >
        <X className="h-3.5 w-3.5 mr-1" />Clear
      </Button>
    </div>
  )
}
