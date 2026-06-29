import { Link } from 'react-router-dom'
import { useTicketStore } from '@/store/ticketStore'
import TicketTable from './TicketTable'
import TicketFilters from './TicketFilters'
import BulkActionBar from './BulkActionBar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Inbox, Plus, RefreshCw } from 'lucide-react'

function TicketListSkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="p-3 border-b bg-muted/30">
        <div className="flex gap-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="p-3 border-b flex items-center gap-4">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-7 w-7 rounded-full" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-16 ml-auto" />
        </div>
      ))}
    </div>
  )
}

export default function TicketList() {
  const { tickets, isLoading, pagination, filters, resetFilters } = useTicketStore()
  const hasFilters = filters.status || filters.priority || filters.department || filters.search || filters.tag || filters.assignedTo || filters.slaBreached || filters.slaBreached

  const viewTitle = (() => {
    if (filters.slaBreached) return 'SLA Breached'
    if (filters.assignedTo === 'me') return 'Assigned to Me'
    if (filters.assignedTo === 'unassigned') return 'Unassigned'
    if (filters.priority) return `${filters.priority} Priority`
    if (filters.department) return filters.department
    if (filters.tag) return `Tag: ${filters.tag}`
    switch (filters.status) {
      case 'open': return 'Open'
      case 'in-progress': return 'Working'
      case 'resolved': return 'Resolved'
      case 'closed': return 'Closed'
      case 'spam': return 'Spam'
      default: return 'All Tickets'
    }
  })()

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-foreground">{viewTitle}</h2>
          {pagination.total > 0 && (
            <span className="text-xs text-muted-foreground">
              Displaying {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => window.location.reload()} aria-label="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button size="sm" asChild>
            <Link to="/submit">
              <Plus className="h-4 w-4 mr-1" />
              New Ticket
            </Link>
          </Button>
        </div>
      </div>

      <TicketFilters />

      <BulkActionBar />

      {isLoading ? (
        <TicketListSkeleton />
      ) : tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border rounded-lg">
          <Inbox className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No tickets found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            {hasFilters
              ? 'Try adjusting your filters or search.'
              : 'New tickets will appear here when clients submit them.'}
          </p>
          {hasFilters && (
            <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <TicketTable />
      )}

      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => useTicketStore.getState().setPagination({ page: pagination.page - 1 })}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.pages}
            onClick={() => useTicketStore.getState().setPagination({ page: pagination.page + 1 })}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
