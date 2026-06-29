import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import StatusBadge from '@/components/ui/StatusBadge'
import { AlertCircle, Inbox, RefreshCw, ExternalLink } from 'lucide-react'
import { formatDate } from '@/utils/helpers'
import api from '@/utils/api'

export default function CustomerDetailDialog({ customerId, open, onOpenChange }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchDetail = async () => {
    if (!customerId) return
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/customers/${customerId}`)
      setData(res.data)
    } catch {
      setError('Failed to load customer details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open && customerId) fetchDetail()
    if (!open) setData(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, customerId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{data?.customer?.name || 'Customer'}</DialogTitle>
          <DialogDescription>{data?.customer?.email}</DialogDescription>
        </DialogHeader>

        {error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between gap-2">
              <span>{error}</span>
              <Button size="sm" variant="outline" onClick={fetchDetail}>
                <RefreshCw className="h-3.5 w-3.5 mr-1" /> Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : loading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : data ? (
          <>
            <div className="grid grid-cols-3 gap-3">
              <StatBox label="Total tickets" value={data.stats.total} />
              <StatBox label="Open" value={data.stats.open} className="text-blue-600" />
              <StatBox label="Resolved" value={data.stats.resolved} className="text-emerald-600" />
            </div>

            <div className="mt-2 flex-1 overflow-y-auto">
              {data.tickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Inbox className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No tickets from this customer yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {data.tickets.map((t) => (
                    <Link
                      key={t._id}
                      to={`/tickets/${t._id}`}
                      className="flex items-center justify-between gap-3 p-3 border rounded-md hover:bg-muted/40 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-muted-foreground">{t.token}</span>
                          <StatusBadge status={t.status} />
                        </div>
                        <p className="text-sm truncate mt-0.5">{t.subject || 'No subject'}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {t.department || 'Unassigned'} · {formatDate(t.createdAt)}
                        </p>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function StatBox({ label, value, className = '' }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <p className={`text-xl font-bold tabular-nums ${className}`}>{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  )
}
