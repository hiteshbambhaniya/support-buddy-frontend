import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Clock } from 'lucide-react'

export default function SLATimer({ deadline }) {
  const [timeLeft, setTimeLeft] = useState('')
  const [urgency, setUrgency] = useState('green')

  useEffect(() => {
    if (!deadline) return

    const update = () => {
      const now = new Date()
      const end = new Date(deadline)
      const diff = end - now

      if (diff <= 0) {
        setTimeLeft('Overdue')
        setUrgency('red')
        return
      }

      const hours = Math.floor(diff / 3600000)
      const minutes = Math.floor((diff % 3600000) / 60000)

      if (hours < 1) {
        setTimeLeft(`${minutes}m`)
        setUrgency('red')
      } else if (hours < 4) {
        setTimeLeft(`${hours}h ${minutes}m`)
        setUrgency('amber')
      } else {
        setTimeLeft(`${hours}h`)
        setUrgency('green')
      }
    }

    update()
    const interval = setInterval(update, 60000)
    return () => clearInterval(interval)
  }, [deadline])

  if (!deadline) return null

  return (
    <Badge
      variant="outline"
      className={cn(
        'text-xs gap-1',
        urgency === 'red' && 'border-red-300 bg-red-50 text-red-700',
        urgency === 'amber' && 'border-yellow-300 bg-yellow-50 text-yellow-700',
        urgency === 'green' && 'border-emerald-300 bg-emerald-50 text-emerald-700'
      )}
    >
      <Clock className="h-3 w-3" />
      {timeLeft}
    </Badge>
  )
}
