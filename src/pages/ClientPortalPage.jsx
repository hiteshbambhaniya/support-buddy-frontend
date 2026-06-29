import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/store/authStore'
import { Link } from 'react-router-dom'
import api from '@/utils/api'
import ConversationThread from '@/components/chat/ConversationThread'
import ReplyComposer from '@/components/chat/ReplyComposer'
import StatusBadge from '@/components/ui/StatusBadge'
import SLATimer from '@/components/ui/SLATimer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { Loader2, Inbox, Plus, MessageSquare } from 'lucide-react'
import { formatDate, timeAgo } from '@/utils/helpers'

export default function ClientPortalPage() {
  const { user } = useAuthStore()
  const [tickets, setTickets] = useState([])
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTickets = useCallback(async () => {
    try {
      const res = await api.get('/tickets/my')
      setTickets(res.data.tickets)
      setError(null)
    } catch {
      setError('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTickets() }, [fetchTickets])

  const handleTicketSelect = (ticket) => { setSelectedTicket(ticket) }

  const handleReplySent = async () => {
    const res = await api.get(`/tickets/${selectedTicket._id}/conversation`)
    setSelectedTicket((prev) => ({ ...prev, conversation: res.data.conversation }))
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))}
          </div>
          <div className="lg:col-span-2">
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={fetchTickets}>Retry</Button>
      </div>
    )
  }

  const openCount = tickets.filter(t => t.status === 'open' || t.status === 'in-progress').length
  const resolvedCount = tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track your support requests and communicate with our team
          </p>
        </div>
        <Button asChild>
          <Link to="/submit">
            <Plus className="h-4 w-4 mr-1.5" />Submit New Ticket
          </Link>
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{tickets.length}</p>
            <p className="text-xs text-muted-foreground">Total Tickets</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{openCount}</p>
            <p className="text-xs text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600">{resolvedCount}</p>
            <p className="text-xs text-muted-foreground">Resolved</p>
          </CardContent>
        </Card>
      </div>

      {tickets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Inbox className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No tickets yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Submit a ticket to get support from our team</p>
            <Button className="mt-4" asChild>
              <Link to="/submit">Submit Your First Ticket</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
          {/* Ticket list */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide px-1 mb-2">
              Your Tickets ({tickets.length})
            </p>
            {tickets.map((t) => (
              <Card
                key={t._id}
                className={cn(
                  'cursor-pointer transition-all hover:shadow-sm',
                  selectedTicket?._id === t._id
                    ? 'ring-2 ring-primary border-primary/50 shadow-sm'
                    : 'hover:border-muted-foreground/30'
                )}
                onClick={() => handleTicketSelect(t)}
                role="button"
                tabIndex={0}
                aria-label={`Ticket ${t.token}: ${t.subject}`}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleTicketSelect(t) }}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[11px] text-primary font-semibold">{t.token}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="text-sm font-medium truncate">{t.subject}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[11px] text-muted-foreground">{timeAgo(t.createdAt)}</span>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3 text-muted-foreground" />
                      <span className="text-[11px] text-muted-foreground">
                        {t.conversation?.length || 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Conversation panel */}
          <div>
            {selectedTicket ? (
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-primary">{selectedTicket.token}</span>
                      <StatusBadge status={selectedTicket.status} />
                      {selectedTicket.priority && (
                        <Badge variant="outline" className="text-[10px]">{selectedTicket.priority}</Badge>
                      )}
                    </div>
                    {selectedTicket.slaDeadline && (
                      <SLATimer deadline={selectedTicket.slaDeadline} />
                    )}
                  </div>
                  <CardTitle className="text-base">{selectedTicket.subject}</CardTitle>
                  <p className="text-xs text-muted-foreground">{formatDate(selectedTicket.createdAt)}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ConversationThread
                    conversation={selectedTicket.conversation || []}
                    isSupport={false}
                  />
                  <Separator />
                  {selectedTicket.status !== 'closed' && selectedTicket.status !== 'resolved' ? (
                    <ReplyComposer
                      ticketId={selectedTicket._id}
                      onReplySent={handleReplySent}
                      placeholder="Type your reply to support..."
                      isClient
                    />
                  ) : (
                    <p className="text-center text-sm text-muted-foreground py-4">
                      This ticket is {selectedTicket.status}. Submit a new ticket if you need further help.
                    </p>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="h-full">
                <CardContent className="flex flex-col items-center justify-center py-20">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground">Select a ticket to view the conversation</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
