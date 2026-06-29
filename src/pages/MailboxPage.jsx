import { useEffect, useCallback, useState } from 'react'
import { toast } from 'sonner'
import api from '@/utils/api'
import { useMailboxStore } from '@/store/mailboxStore'
import MailboxTable from '@/components/mailbox/MailboxTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import ColorTag from '@/components/ui/ColorTag'
import { Mail, RefreshCw, Search, X, AlertTriangle, Loader2 } from 'lucide-react'

function MailboxSkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="p-3 border-b bg-muted/30 flex gap-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-48" />
      </div>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="p-3 border-b flex items-center gap-4">
          <Skeleton className="h-7 w-7 rounded-full" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-16 ml-auto" />
        </div>
      ))}
    </div>
  )
}

export default function MailboxPage() {
  const {
    emails, isLoading, isSyncing, filters, pagination,
    setEmails, setLoading, setSyncing, setFilters, setPagination
  } = useMailboxStore()
  const [tagCounts, setTagCounts] = useState([])
  const [error, setError] = useState(null)

  const fetchEmails = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = { page: pagination.page, limit: pagination.limit }
      if (filters.tag) params.tag = filters.tag
      if (filters.search) params.search = filters.search

      const res = await api.get('/mailbox', { params })
      setEmails(res.data.emails || [])
      setPagination({ total: res.data.total, pages: res.data.pages })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load mailbox')
    } finally {
      setLoading(false)
    }
  }, [filters.tag, filters.search, pagination.page])

  const fetchTagCounts = useCallback(async () => {
    try {
      const res = await api.get('/mailbox/tags')
      setTagCounts(res.data.tagCounts || [])
    } catch {
      // non-critical
    }
  }, [])

  useEffect(() => {
    const debounce = setTimeout(fetchEmails, filters.search ? 300 : 0)
    return () => clearTimeout(debounce)
  }, [fetchEmails])

  useEffect(() => { fetchTagCounts() }, [fetchTagCounts, emails])

  const handleSync = async () => {
    setSyncing(true)
    try {
      const res = await api.post('/mailbox/sync')
      toast.success(`Synced ${res.data.synced} email(s)`)
      await fetchEmails()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sync failed')
    } finally {
      setSyncing(false)
    }
  }

  const hasFilters = filters.tag || filters.search

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Mailbox</h2>
          {pagination.total > 0 && (
            <span className="text-xs text-muted-foreground">{pagination.total} emails</span>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={handleSync} disabled={isSyncing}>
          {isSyncing ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5 mr-1.5" />}
          Sync inbox
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search sender or subject..."
            className="pl-9 pr-8 h-9 text-sm"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            aria-label="Search emails"
          />
          {filters.search && (
            <button
              onClick={() => setFilters({ search: '' })}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {tagCounts.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {tagCounts.map(({ tag, count }) => (
              <button
                key={tag}
                onClick={() => setFilters({ tag: filters.tag === tag ? '' : tag })}
                className={cnTagBtn(filters.tag === tag)}
                aria-label={`Filter by ${tag}`}
                aria-pressed={filters.tag === tag}
              >
                <ColorTag tag={tag} />
                <span className="text-[10px] tabular-nums text-muted-foreground">{count}</span>
              </button>
            ))}
          </div>
        )}
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => setFilters({ tag: '', search: '' })} className="h-8 text-xs">
            Clear
          </Button>
        )}
      </div>

      {/* Content */}
      {error ? (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between w-full">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={fetchEmails}>Retry</Button>
          </AlertDescription>
        </Alert>
      ) : isLoading ? (
        <MailboxSkeleton />
      ) : emails.length === 0 ? (
        <div className="border rounded-lg flex flex-col items-center justify-center py-16 text-center">
          <Mail className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No emails{hasFilters ? ' match your filters' : ' yet'}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {hasFilters ? 'Try clearing filters.' : 'Sync the inbox to pull the latest mail.'}
          </p>
          {!hasFilters && (
            <Button variant="outline" size="sm" onClick={handleSync} disabled={isSyncing} className="mt-4">
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Sync inbox
            </Button>
          )}
        </div>
      ) : (
        <>
          <MailboxTable emails={emails} />
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.pages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline" size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPagination({ page: pagination.page - 1 })}
                >
                  Previous
                </Button>
                <Button
                  variant="outline" size="sm"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPagination({ page: pagination.page + 1 })}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function cnTagBtn(active) {
  return [
    'inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition-colors',
    active ? 'bg-accent ring-1 ring-primary/40' : 'hover:bg-accent/50'
  ].join(' ')
}
