import { cn } from '@/lib/utils'
import Avatar from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Copy, Forward, Quote } from 'lucide-react'
import { toast } from 'sonner'
import { formatDate } from '@/utils/helpers'

export default function MessageBubble({ message, isOwn, isSystem, showChannel }) {
  if (isSystem) {
    return (
      <div className="flex justify-center py-1">
        <span className="text-[11px] text-muted-foreground bg-muted px-3 py-1 rounded-full">
          {message.message}
        </span>
      </div>
    )
  }

  const senderName = isOwn ? (message.agentName || 'Support') : 'Client'

  const handleCopy = () => {
    navigator.clipboard.writeText(message.message)
    toast.success('Copied to clipboard')
  }

  return (
    <div className={cn('flex gap-2.5 group', isOwn && 'flex-row-reverse')}>
      <Avatar name={senderName} size="sm" className={cn(isOwn && 'bg-blue-500')} />

      <div className={cn('flex-1 min-w-0', isOwn && 'flex flex-col items-end')}>
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-medium">{senderName}</span>
          {showChannel && message.channel && (
            <Badge variant="outline" className="text-[9px] h-4 px-1">{message.channel}</Badge>
          )}
          <span className="text-[10px] text-muted-foreground">{formatDate(message.timestamp)}</span>

          {/* Per-message actions */}
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-5 w-5" aria-label="Message actions">
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isOwn ? 'end' : 'start'} className="w-36">
                <DropdownMenuItem onClick={handleCopy}>
                  <Copy className="h-3.5 w-3.5 mr-2" />Copy
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Quote className="h-3.5 w-3.5 mr-2" />Quote
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Forward className="h-3.5 w-3.5 mr-2" />Forward
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className={cn(
          'rounded-lg px-3 py-2 text-sm whitespace-pre-wrap break-words [overflow-wrap:anywhere] max-w-[85%] min-w-0',
          isOwn ? 'bg-primary/10 text-foreground' : 'bg-muted text-foreground'
        )}>
          <LinkifiedText text={message.message} />
        </div>
      </div>
    </div>
  )
}

function LinkifiedText({ text }) {
  if (!text) return null
  const urlRegex = /(https?:\/\/[^\s]+)/g
  const parts = text.split(urlRegex)
  return (
    <>
      {parts.map((part, i) => {
        if (urlRegex.test(part)) {
          urlRegex.lastIndex = 0
          return (
            <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
              {part}
            </a>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}
