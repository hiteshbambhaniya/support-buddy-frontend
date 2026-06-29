import Avatar from '@/components/ui/Avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Separator } from '@/components/ui/separator'
import { Mail, Phone, Copy, ExternalLink, Pencil, Folder, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'
import { timeAgo } from '@/utils/helpers'
import ColorTag from '@/components/ui/ColorTag'

export default function RequesterPanel({ ticket }) {
  const [copied, setCopied] = useState(false)

  const copyEmail = () => {
    navigator.clipboard.writeText(ticket.clientEmail)
    toast.success('Email copied')
  }

  const copyToken = () => {
    navigator.clipboard.writeText(ticket.token)
    setCopied(true)
    toast.success('Ticket ID copied')
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Requested by
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Avatar + name */}
        <div className="flex items-center gap-3">
          <Avatar name={ticket.clientName} size="lg" />
          <div className="min-w-0">
            <p className="font-semibold text-sm">{ticket.clientName}</p>
            <p className="text-xs text-muted-foreground truncate">{ticket.clientEmail}</p>
          </div>
        </div>

        {/* Quick actions */}
        <TooltipProvider delayDuration={0}>
          <div className="flex items-center gap-1">
            <ActionIcon icon={Mail} label="Send email" onClick={() => window.open(`mailto:${ticket.clientEmail}`)} />
            <ActionIcon icon={Pencil} label="Edit contact" />
            <ActionIcon icon={Phone} label="Call" />
            <ActionIcon icon={Copy} label="Copy email" onClick={copyEmail} />
            <ActionIcon icon={ExternalLink} label="Open profile" />
            <ActionIcon icon={Folder} label="View all tickets" />
          </div>
        </TooltipProvider>

        <Separator />

        {/* Conversation timeline */}
        {ticket.conversation && ticket.conversation.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider font-medium text-muted-foreground">
              Timeline
            </p>
            <div className="space-y-1 max-h-[250px] overflow-y-auto">
              {ticket.conversation.slice(-6).reverse().map((msg, i) => (
                <div key={i} className="flex items-start gap-2 p-1.5 rounded hover:bg-muted/30 transition-colors">
                  <Badge
                    variant="outline"
                    className={`text-[9px] shrink-0 ${
                      msg.role === 'client' ? 'border-orange-200 bg-orange-50 text-orange-700'
                      : msg.role === 'support' ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-gray-50 text-gray-600'
                    }`}
                  >
                    {timeAgo(msg.timestamp)}
                  </Badge>
                  {msg.agentName && (
                    <Badge variant="secondary" className="text-[9px] shrink-0">{msg.agentName}</Badge>
                  )}
                  <p className="text-[10px] text-muted-foreground truncate flex-1">
                    {msg.message.substring(0, 40)}{msg.message.length > 40 ? '...' : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Ticket reference */}
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
            <span className="text-xs">@</span>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground">Ticket</p>
            <p className="text-xs font-mono font-semibold text-primary truncate">{ticket.token}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 ml-auto shrink-0"
            onClick={copyToken}
            aria-label="Copy ticket ID"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        </div>

        {/* Open in new window */}
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs text-muted-foreground"
          onClick={() => window.open(`/tickets/${ticket._id}`, '_blank')}
        >
          <ExternalLink className="h-3 w-3 mr-1.5" />
          Open in new window
        </Button>
      </CardContent>
    </Card>
  )
}

function ActionIcon({ icon: Icon, label, onClick }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onClick}
          aria-label={label}
        >
          <Icon className="h-3.5 w-3.5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
