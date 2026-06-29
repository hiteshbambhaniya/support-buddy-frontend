import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  CalendarDays, Plus, Trash2, Sun, Moon, CalendarOff, Loader2, MousePointerClick,
} from 'lucide-react'

const WEEKDAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function formatLong(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

/**
 * Right-half panel: shows full detail for the selected calendar day.
 * - Working / off / holiday status
 * - Holidays on this day with inline add + remove
 */
export default function DayDetailPanel({
  selectedDate,
  holidays = [],
  businessDays = [1, 2, 3, 4, 5, 6],
  onAddHoliday,
  onRemoveHoliday,
}) {
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => { setName('') }, [selectedDate])

  if (!selectedDate) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/20 p-6 text-center">
        <MousePointerClick className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Select a day</p>
        <p className="text-xs text-muted-foreground/70">
          Click any date on the calendar to view details and schedule holidays.
        </p>
      </div>
    )
  }

  const weekday = new Date(selectedDate + 'T00:00:00').getDay()
  const dayHolidays = holidays.filter((h) => h.date === selectedDate)
  const isWorkingDay = businessDays.includes(weekday)
  const isHoliday = dayHolidays.length > 0
  const isBusiness = isWorkingDay && !isHoliday

  const status = isHoliday
    ? { label: 'Holiday', icon: CalendarOff, cls: 'bg-rose-100 text-rose-700', dot: 'bg-rose-600' }
    : isBusiness
      ? { label: 'Business Hours', icon: Sun, cls: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' }
      : { label: 'Off Day', icon: Moon, cls: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' }

  const StatusIcon = status.icon

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setAdding(true)
    try {
      await onAddHoliday({ date: selectedDate, name: name.trim() })
      setName('')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="flex h-full flex-col rounded-lg border bg-card">
      {/* Header */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            {formatLong(selectedDate)}
          </div>
          <Badge variant="outline" className={cn('gap-1.5 border-transparent', status.cls)}>
            <StatusIcon className="h-3 w-3" />
            {status.label}
          </Badge>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {WEEKDAY_LABELS[weekday]} ·{' '}
          {isWorkingDay ? 'Configured as a working day' : 'Configured as a non-working day'}
        </p>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Holidays on this day */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Holidays on this day
          </p>
          {dayHolidays.length === 0 ? (
            <p className="rounded-md border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
              No holidays scheduled
            </p>
          ) : (
            <ul className="space-y-1.5">
              {dayHolidays.map((h) => (
                <li
                  key={h.date + h.name}
                  className="flex items-center justify-between rounded-md border bg-rose-50/50 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-100 text-rose-600">
                      <CalendarOff className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-sm font-medium">{h.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemoveHoliday(h.date)}
                    aria-label={`Remove ${h.name}`}
                    className="h-7 w-7 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Add holiday for this day */}
        <form onSubmit={handleAdd} className="space-y-2 rounded-md border bg-muted/20 p-3">
          <Label htmlFor="day-holiday-name" className="text-xs font-medium">
            Add holiday for this day
          </Label>
          <div className="flex gap-2">
            <Input
              id="day-holiday-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Diwali"
              className="h-9"
            />
            <Button type="submit" size="sm" disabled={adding || !name.trim()} className="shrink-0">
              {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span className="ml-1">Add</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
