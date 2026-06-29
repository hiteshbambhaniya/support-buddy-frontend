import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTicketStore } from '@/store/ticketStore'
import { useUIStore } from '@/store/uiStore'
import TicketDetail from '@/components/tickets/TicketDetail'
import api from '@/utils/api'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ArrowLeft, AlertTriangle } from 'lucide-react'

function TicketDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-5 w-32" />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-4">
          <div className="rounded-lg border p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="rounded-lg border p-5">
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-lg border p-5 space-y-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TicketDetailPage() {
  const { id } = useParams()
  const { activeTicket, setActiveTicket } = useTicketStore()
  const { openTab } = useUIStore()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTicket()
  }, [id])

  const fetchTicket = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await api.get(`/tickets/${id}`)
      const ticket = res.data.ticket || res.data
      setActiveTicket(ticket)
      openTab(ticket)
    } catch {
      setError('Ticket not found or you do not have access.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) return <TicketDetailSkeleton />

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Alert variant="destructive" className="max-w-md">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/"><ArrowLeft className="h-4 w-4 mr-2" />Back to Queue</Link>
        </Button>
      </div>
    )
  }

  if (!activeTicket) return null

  return (
    <div className="lg:h-full flex flex-col lg:min-h-0">
      <Button variant="ghost" size="sm" className="mb-3 self-start shrink-0" asChild>
        <Link to="/"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
      </Button>
      <div className="flex-1 lg:min-h-0">
        <TicketDetail ticket={activeTicket} onUpdate={fetchTicket} />
      </div>
    </div>
  )
}
