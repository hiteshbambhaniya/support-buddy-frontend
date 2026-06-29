import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import StatusBadge from '@/components/ui/StatusBadge'
import { User, Mail, Ticket, Clock } from 'lucide-react'
import api from '@/utils/api'
import { timeAgo } from '@/utils/helpers'

export default function CustomerHistoryPanel({ email, currentTicketId }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!email) return
    setLoading(true)
    api.get(`/tickets/customer/${encodeURIComponent(email)}/history`)
      .then(res => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [email])

  if (loading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Customer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!data) return null

  const otherTickets = data.tickets.filter(t => t._id !== currentTicketId)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <User className="h-4 w-4" />
          Customer Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm">
          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-muted-foreground truncate">{email}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatBox icon={Ticket} label="Total tickets" value={data.totalTickets} />
          <StatBox icon={Clock} label="Avg resolution" value={data.avgResolutionHours ? `${data.avgResolutionHours}h` : '—'} />
        </div>

        {otherTickets.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-wider font-medium text-muted-foreground">
              Previous tickets
            </p>
            <div className="space-y-1 max-h-[200px] overflow-y-auto">
              {otherTickets.slice(0, 5).map(t => (
                <Link
                  key={t._id}
                  to={`/tickets/${t._id}`}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-accent/50 transition-colors text-xs"
                >
                  <div className="flex-1 min-w-0">
                    <span className="font-mono text-primary font-medium">{t.token}</span>
                    <p className="text-muted-foreground truncate">{t.subject}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <StatusBadge status={t.status} />
                    <span className="text-[10px] text-muted-foreground">{timeAgo(t.createdAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
            {otherTickets.length > 5 && (
              <p className="text-[10px] text-muted-foreground text-center">
                +{otherTickets.length - 5} more
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatBox({ icon: Icon, label, value }) {
  return (
    <div className="p-2 rounded-md bg-muted/50 text-center">
      <Icon className="h-3.5 w-3.5 text-muted-foreground mx-auto mb-1" />
      <p className="text-sm font-semibold">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  )
}
