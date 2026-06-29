import { useState } from 'react'
import { toast } from 'sonner'
import api from '@/utils/api'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

const DAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
]

function sameSet(a, b) {
  if (a.length !== b.length) return false
  const setB = new Set(b)
  return a.every((x) => setB.has(x))
}

/**
 * Configure which weekdays count as working days (e.g. Sat & Sun off).
 */
export default function WorkingDaysConfigurator({ businessDays = [1, 2, 3, 4, 5, 6], onSaved }) {
  const [selected, setSelected] = useState(businessDays)
  const [saving, setSaving] = useState(false)

  const toggle = (value) => {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]
    )
  }

  const dirty = !sameSet(selected, businessDays)

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.put('/admin/working-days', { businessDays: selected })
      toast.success('Working days updated')
      onSaved?.(res.data.businessDays, res.data.currentMode)
    } catch {
      toast.error('Failed to update working days')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {DAYS.map((d) => {
          const active = selected.includes(d.value)
          return (
            <button
              key={d.value}
              type="button"
              onClick={() => toggle(d.value)}
              aria-pressed={active}
              className={cn(
                'h-9 w-12 rounded-md border text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              {d.label}
            </button>
          )
        })}
      </div>
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={handleSave} disabled={!dirty || saving || selected.length === 0}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save working days
        </Button>
        {selected.length === 0 && (
          <span className="text-xs text-destructive">Select at least one day</span>
        )}
        {dirty && selected.length > 0 && (
          <span className="text-xs text-muted-foreground">Unsaved changes</span>
        )}
      </div>
    </div>
  )
}
