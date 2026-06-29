import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import {
  Inbox, Clock, CheckCircle, AlertTriangle, Layers, RefreshCw,
  Building2, Flag, TrendingUp, BarChart3,
} from 'lucide-react'
import api from '@/utils/api'

const PRIORITY_COLORS = {
  Critical: 'bg-red-500',
  High: 'bg-orange-500',
  Medium: 'bg-yellow-500',
  Low: 'bg-emerald-500',
}

const DEPT_COLORS = [
  'bg-blue-500', 'bg-violet-500', 'bg-cyan-500', 'bg-pink-500', 'bg-teal-500', 'bg-indigo-500',
]

export default function StatsPanel() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const fetchStats = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError(false)
    try {
      const res = await api.get('/admin/stats')
      setStats(res.data)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchStats() }, [])

  if (loading) return <StatsSkeleton />

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between gap-4">
          <span>Couldn't load statistics.</span>
          <Button variant="outline" size="sm" onClick={() => fetchStats()}>Retry</Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (!stats) return null

  const total = stats.totalTickets || 0
  const resolutionRate = total > 0 ? Math.round((stats.resolvedTickets / total) * 100) : 0
  const activeTotal = (stats.openTickets || 0) + (stats.inProgressTickets || 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
            Overview
          </h2>
          <p className="text-xs text-muted-foreground">Live ticket metrics across the workspace</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => fetchStats(true)} disabled={refreshing} className="gap-2">
          <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon={Layers} label="Total Tickets" value={total} tone="slate" />
        <StatCard icon={Inbox} label="Open" value={stats.openTickets} tone="blue" />
        <StatCard icon={Clock} label="In Progress" value={stats.inProgressTickets} tone="violet" />
        <StatCard icon={CheckCircle} label="Resolved" value={stats.resolvedTickets} tone="emerald" />
        <StatCard icon={AlertTriangle} label="Pending BH" value={stats.pendingTickets} tone="orange" />
      </div>

      {/* Highlight row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Resolution Rate</p>
                <p className="text-xs text-muted-foreground">{stats.resolvedTickets} of {total} resolved</p>
              </div>
            </div>
            <span className="text-2xl font-bold tabular-nums">{resolutionRate}%</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <Inbox className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Active Workload</p>
                <p className="text-xs text-muted-foreground">Open + in progress</p>
              </div>
            </div>
            <span className="text-2xl font-bold tabular-nums">{activeTotal}</span>
          </CardContent>
        </Card>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <BreakdownCard
          title="Active by Department"
          icon={Building2}
          items={stats.departmentStats}
          emptyLabel="No active tickets by department"
          colorFor={(_, i) => DEPT_COLORS[i % DEPT_COLORS.length]}
          fallbackKey="Unassigned"
        />
        <BreakdownCard
          title="Active by Priority"
          icon={Flag}
          items={stats.priorityStats}
          emptyLabel="No active tickets by priority"
          colorFor={(key) => PRIORITY_COLORS[key] || 'bg-muted-foreground/40'}
          fallbackKey="Unset"
        />
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    blue: 'bg-blue-100 text-blue-700',
    violet: 'bg-violet-100 text-violet-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    orange: 'bg-orange-100 text-orange-700',
  }
  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="flex items-center gap-3 p-4">
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', tones[tone])}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold tabular-nums leading-none">{value ?? 0}</p>
          <p className="mt-1 truncate text-[11px] text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function BreakdownCard({ title, icon: Icon, items, emptyLabel, colorFor, fallbackKey }) {
  const data = Array.isArray(items) ? items : []
  const max = data.reduce((m, d) => Math.max(m, d.count || 0), 0)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Icon className="h-4 w-4 text-muted-foreground" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">{emptyLabel}</p>
        ) : (
          <ul className="space-y-3">
            {data.map((d, i) => {
              const key = d._id || fallbackKey
              const pct = max > 0 ? Math.round(((d.count || 0) / max) * 100) : 0
              return (
                <li key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{key}</span>
                    <span className="font-semibold tabular-nums">{d.count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn('h-full rounded-full transition-all', colorFor(key, i))}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function StatsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full" /></CardContent></Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full" /></CardContent></Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}><CardContent className="p-4"><Skeleton className="h-32 w-full" /></CardContent></Card>
        ))}
      </div>
    </div>
  )
}
