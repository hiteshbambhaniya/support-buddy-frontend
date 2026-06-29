import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import {
  Users, Search, Trash2, Ban, CheckCircle2, Eye, RefreshCw, AlertCircle, Inbox,
} from 'lucide-react'
import api from '@/utils/api'
import CustomerDetailDialog from '@/components/admin/CustomerDetailDialog'

export default function CustomerManager() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [viewId, setViewId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const debounceRef = useRef(null)

  const fetchCustomers = useCallback(async (searchValue) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/customers', {
        params: searchValue ? { search: searchValue } : {},
      })
      setCustomers(res.data.customers || [])
    } catch {
      setError('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchCustomers(search), 300)
    return () => clearTimeout(debounceRef.current)
  }, [search, fetchCustomers])

  const handleToggleActive = async (customer) => {
    setBusyId(customer._id)
    try {
      await api.patch(`/customers/${customer._id}/active`, { isActive: !customer.isActive })
      toast.success(customer.isActive ? 'Customer deactivated' : 'Customer activated')
      setCustomers((prev) =>
        prev.map((c) => (c._id === customer._id ? { ...c, isActive: !c.isActive } : c))
      )
    } catch {
      toast.error('Failed to update customer')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusyId(deleteTarget._id)
    try {
      await api.delete(`/customers/${deleteTarget._id}`)
      toast.success('Customer deleted')
      setCustomers((prev) => prev.filter((c) => c._id !== deleteTarget._id))
      setDeleteTarget(null)
    } catch {
      toast.error('Failed to delete customer')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Users className="h-4 w-4" />
          Customers
        </CardTitle>
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="pl-8 h-9"
            aria-label="Search customers"
          />
        </div>
      </CardHeader>

      <CardContent>
        {error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between gap-2">
              <span>{error}</span>
              <Button size="sm" variant="outline" onClick={() => fetchCustomers(search)}>
                <RefreshCw className="h-3.5 w-3.5 mr-1" /> Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Inbox className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">No customers found</p>
            <p className="text-xs text-muted-foreground mt-1">
              {search ? 'Try a different search term.' : 'Customers appear here once they raise a ticket.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {customers.map((c) => (
              <CustomerRow
                key={c._id}
                customer={c}
                busy={busyId === c._id}
                onView={setViewId}
                onToggleActive={handleToggleActive}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </CardContent>

      <CustomerDetailDialog
        customerId={viewId}
        open={!!viewId}
        onOpenChange={(open) => { if (!open) setViewId(null) }}
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete customer?</DialogTitle>
            <DialogDescription>
              This permanently removes the account for{' '}
              <strong>{deleteTarget?.email}</strong>. Their tickets are kept for history but
              unlinked from the account. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={busyId === deleteTarget?._id}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

function CustomerRow({ customer, busy, onView, onToggleActive, onDelete }) {
  return (
    <div className="flex items-center justify-between gap-3 p-3 border rounded-md hover:bg-muted/30 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium truncate">{customer.name}</span>
          {!customer.isActive && <Badge variant="secondary" className="text-[10px]">Inactive</Badge>}
        </div>
        <p className="text-xs text-muted-foreground truncate">{customer.email}</p>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <div className="text-center hidden sm:block">
          <p className="text-sm font-semibold tabular-nums">{customer.ticketCount}</p>
          <p className="text-[10px] text-muted-foreground">tickets</p>
        </div>
        <div className="text-center hidden sm:block">
          <p className="text-sm font-semibold tabular-nums text-blue-600">{customer.openTicketCount}</p>
          <p className="text-[10px] text-muted-foreground">open</p>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="icon" className="h-7 w-7"
            onClick={() => onView(customer._id)}
            aria-label={`View ${customer.name}'s tickets`}
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost" size="icon" className="h-7 w-7"
            disabled={busy}
            onClick={() => onToggleActive(customer)}
            aria-label={customer.isActive ? `Deactivate ${customer.name}` : `Activate ${customer.name}`}
          >
            {customer.isActive
              ? <Ban className="h-3.5 w-3.5 text-orange-600" />
              : <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
          </Button>
          <Button
            variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"
            disabled={busy}
            onClick={() => onDelete(customer)}
            aria-label={`Delete ${customer.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
