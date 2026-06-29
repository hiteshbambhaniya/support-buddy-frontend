import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function toDateStr(year, month, day) {
  const m = String(month + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

/**
 * Full month calendar (Google Calendar style), sized to fit a half-width column.
 * - Non-working days rendered as off-hours
 * - Holidays highlighted
 * - Click a day to select it
 */
export default function ScheduleCalendar({
  holidays = [],
  businessDays = [1, 2, 3, 4, 5, 6],
  selectedDate,
  onSelectDate,
}) {
  const today = new Date()
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() })

  const holidayMap = useMemo(() => {
    const map = {}
    holidays.forEach((h) => { map[h.date] = h.name })
    return map
  }, [holidays])

  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate())

  const cells = useMemo(() => {
    const firstDay = new Date(cursor.year, cursor.month, 1).getDay()
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate()
    const result = []
    for (let i = 0; i < firstDay; i++) result.push(null)
    for (let d = 1; d <= daysInMonth; d++) result.push(d)
    while (result.length % 7 !== 0) result.push(null)
    return result
  }, [cursor])

  const goPrev = () => setCursor((c) => {
    const month = c.month === 0 ? 11 : c.month - 1
    const year = c.month === 0 ? c.year - 1 : c.year
    return { year, month }
  })

  const goNext = () => setCursor((c) => {
    const month = c.month === 11 ? 0 : c.month + 1
    const year = c.month === 11 ? c.year + 1 : c.year
    return { year, month }
  })

  const goToday = () => setCursor({ year: today.getFullYear(), month: today.getMonth() })

  return (
    <div className="flex h-full flex-col rounded-lg border bg-card">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b px-3 py-2.5">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold tabular-nums">
            {MONTHS[cursor.month]} {cursor.year}
          </h3>
          <Button variant="outline" size="sm" className="h-6 px-2 text-[11px]" onClick={goToday}>
            Today
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={goPrev} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={goNext} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 border-b bg-muted/40">
        {WEEKDAYS.map((w, i) => (
          <div
            key={w}
            className={cn(
              'py-1.5 text-center text-[10px] font-semibold uppercase tracking-wide',
              businessDays.includes(i) ? 'text-muted-foreground' : 'text-muted-foreground/50'
            )}
          >
            {w}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid flex-1 grid-cols-7">
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="min-h-[56px] border-b border-r bg-muted/20 last:border-r-0" />
          }

          const dateStr = toDateStr(cursor.year, cursor.month, day)
          const weekday = new Date(cursor.year, cursor.month, day).getDay()
          const isOff = !businessDays.includes(weekday)
          const holidayName = holidayMap[dateStr]
          const isToday = dateStr === todayStr
          const isSelected = dateStr === selectedDate
          const colInRow = idx % 7

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate?.(dateStr)}
              className={cn(
                'min-h-[56px] border-b border-r p-1 text-left align-top transition-colors last:border-r-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                colInRow === 6 && 'border-r-0',
                holidayName ? 'bg-rose-50 hover:bg-rose-100' : isOff ? 'bg-muted/30 hover:bg-muted/50' : 'bg-card hover:bg-accent/50',
                isSelected && 'ring-2 ring-primary ring-inset'
              )}
              aria-label={`${dateStr}${holidayName ? `, holiday: ${holidayName}` : ''}`}
              aria-pressed={isSelected}
            >
              <span
                className={cn(
                  'inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium tabular-nums',
                  isToday ? 'bg-primary text-primary-foreground' : 'text-foreground'
                )}
              >
                {day}
              </span>
              {holidayName && (
                <span className="mt-0.5 block h-1.5 w-1.5 rounded-full bg-rose-600" title={holidayName} />
              )}
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 border-t px-3 py-2 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-600" /> Holiday
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-muted-foreground/40" /> Off day
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Today
        </span>
      </div>
    </div>
  )
}
