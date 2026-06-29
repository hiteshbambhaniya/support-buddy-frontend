import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import api from '@/utils/api'
import { useTemporalStore } from '@/store/temporalStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Sun, Moon, Calendar as CalendarIcon, AlertTriangle, Loader2, SlidersHorizontal } from 'lucide-react'
import ScheduleCalendar from './ScheduleCalendar'
import DayDetailPanel from './DayDetailPanel'
import WorkingDaysConfigurator from './WorkingDaysConfigurator'

const DEFAULT_BUSINESS_DAYS = [1, 2, 3, 4, 5, 6]

export default function TemporalConfigurator() {
  const { currentMode, override, setMode, setOverride } = useTemporalStore()
  const [holidays, setHolidays] = useState([])
  const [businessDays, setBusinessDays] = useState(DEFAULT_BUSINESS_DAYS)
  const [selectedDate, setSelectedDate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [savingMode, setSavingMode] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)

  useEffect(() => {
    fetchTemporalStatus()
  }, [])

  const fetchTemporalStatus = async () => {
    setLoading(true)
    setError(false)
    try {
      const res = await api.get('/admin/temporal-mode')
      setMode(res.data.currentMode, res.data.nextBusinessDay)
      setOverride(res.data.override)
      setHolidays(res.data.holidays || [])
      if (Array.isArray(res.data.businessDays) && res.data.businessDays.length) {
        setBusinessDays(res.data.businessDays)
      }
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  const handleOverride = async (mode) => {
    setSavingMode(true)
    try {
      const res = await api.post('/admin/temporal-mode/override', { mode, until: null })
      setMode(res.data.currentMode)
      setOverride(res.data.override)
      toast.success(mode ? `Forced ${mode === 'business' ? 'business hours' : 'off hours'}` : 'Override cleared — back to automatic')
    } catch {
      toast.error('Failed to update mode')
    } finally {
      setSavingMode(false)
    }
  }

  const handleAddHoliday = async ({ date, name }) => {
    try {
      const res = await api.post('/admin/holidays', { date, name })
      setHolidays(res.data.holidays || [])
      toast.success('Holiday added')
    } catch {
      toast.error('Failed to add holiday')
      throw new Error('add failed')
    }
  }

  const handleRemoveHoliday = async (date) => {
    const prev = holidays
    setHolidays(holidays.filter((h) => h.date !== date))
    try {
      const res = await api.delete(`/admin/holidays/${date}`)
      setHolidays(res.data.holidays || [])
      toast.success('Holiday removed')
    } catch {
      setHolidays(prev)
      toast.error('Failed to remove holiday')
    }
  }

  const handleWorkingDaysSaved = (days, mode) => {
    setBusinessDays(days)
    if (mode) setMode(mode)
    setConfigOpen(false)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-[460px] w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between gap-4">
          <span>Couldn't load business hours settings.</span>
          <Button variant="outline" size="sm" onClick={fetchTemporalStatus}>Retry</Button>
        </AlertDescription>
      </Alert>
    )
  }

  const isBusiness = currentMode === 'business'
  const ModeIcon = isBusiness ? Sun : Moon

  return (
    <div className="space-y-6">
      {/* Current status + override */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', isBusiness ? 'bg-emerald-100' : 'bg-orange-100')}>
              <ModeIcon className={cn('h-6 w-6', isBusiness ? 'text-emerald-700' : 'text-orange-600')} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">{isBusiness ? 'Business Hours' : 'Off Hours'}</span>
                {override ? (
                  <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-700">Manual</Badge>
                ) : (
                  <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700">Automatic</Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {override ? 'Mode is manually overridden.' : 'Mode follows your configured schedule.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => handleOverride('business')} disabled={savingMode}
              variant={override === 'business' ? 'default' : 'outline'} size="sm">
              {savingMode ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sun className="mr-2 h-4 w-4" />}
              Business
            </Button>
            <Button onClick={() => handleOverride('off-hours')} disabled={savingMode}
              variant={override === 'off-hours' ? 'default' : 'outline'} size="sm">
              {savingMode ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Moon className="mr-2 h-4 w-4" />}
              Off hours
            </Button>
            <Button onClick={() => handleOverride(null)} disabled={savingMode || !override} variant="ghost" size="sm">
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Calendar + Day detail (50 / 50) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <CalendarIcon className="h-4 w-4" />
            Schedule & Holidays
          </CardTitle>
          <Popover open={configOpen} onOpenChange={setConfigOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Configure working days
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto">
              <div className="mb-3">
                <p className="text-sm font-medium">Working days</p>
                <p className="text-xs text-muted-foreground">Pick the days your company operates.</p>
              </div>
              <WorkingDaysConfigurator businessDays={businessDays} onSaved={handleWorkingDaysSaved} />
            </PopoverContent>
          </Popover>
        </CardHeader>
        <CardContent>
          <div className="grid items-stretch gap-4 lg:grid-cols-2">
            <ScheduleCalendar
              holidays={holidays}
              businessDays={businessDays}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
            <DayDetailPanel
              selectedDate={selectedDate}
              holidays={holidays}
              businessDays={businessDays}
              onAddHoliday={handleAddHoliday}
              onRemoveHoliday={handleRemoveHoliday}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
