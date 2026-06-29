import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useTicketStore } from '@/store/ticketStore'
import { toast } from 'sonner'
import PriorityBadge from '@/components/ui/PriorityBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import ChannelBadge from '@/components/ui/ChannelBadge'
import SLATimer from '@/components/ui/SLATimer'
import Avatar from '@/components/ui/Avatar'
import ColorTag from '@/components/ui/ColorTag'
import AIBriefPanel from '@/components/ai/AIBriefPanel'
import ConversationThread from '@/components/chat/ConversationThread'
import ReplyComposer from '@/components/chat/ReplyComposer'
import TagManager from '@/components/tickets/TagManager'
import CustomerHistoryPanel from '@/components/tickets/CustomerHistoryPanel'
import RequesterPanel from '@/components/tickets/RequesterPanel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Ban, ArrowRightLeft, Clock, MoreHorizontal, AlertTriangle, ExternalLink, Reply, CornerUpLeft, CornerUpRight, Copy, ChevronDown, ChevronUp } from 'lucide-react'
import api from '@/utils/api'
import { formatDate } from '@/utils/helpers'
import { cn } from '@/lib/utils'

export default function TicketDetail({ ticket, onUpdate }) {
  const { user } = useAuthStore()
  const { agents, setAgents } = useTicketStore()
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [showFullMail, setShowFullMail] = useState(false)
  const isSupport = user?.role === 'support' || user?.role === 'admin'
  const composerRef = useRef(null)

  const focusComposer = () => {
    composerRef.current?.focus?.()
  }

  const copyBody = () => {
    navigator.clipboard.writeText(ticket.body || '')
    toast.success('Email copied')
  }

  useEffect(() => {
    if (agents.length === 0) {
      api.get('/users/agents').then(res => setAgents(res.data.agents)).catch(() => {})
    }
  }, [])

  const handleStatusChange = async (newStatus) => {
    setStatusUpdating(true)
    try {
      await api.patch(`/tickets/${ticket._id}/status`, { status: newStatus })
      toast.success(`Status updated to ${newStatus}`)
      onUpdate()
    } catch { toast.error('Failed to update status') }
    finally { setStatusUpdating(false) }
  }

  const handleAssign = async (agentId) => {
    try {
      await api.patch(`/tickets/${ticket._id}/assign`, { agentId: agentId === 'unassign' ? null : agentId })
      toast.success('Ticket assigned')
      onUpdate()
    } catch { toast.error('Failed to assign') }
  }

  const handleSpam = async () => {
    try {
      await api.patch(`/tickets/${ticket._id}/spam`, { isSpam: !ticket.isSpam })
      toast.success(ticket.isSpam ? 'Unmarked as spam' : 'Marked as spam')
      onUpdate()
    } catch { toast.error('Failed to update') }
  }

  const handleTransfer = async (department) => {
    try {
      await api.patch(`/tickets/${ticket._id}/transfer`, { department })
      toast.success(`Transferred to ${department}`)
      onUpdate()
    } catch { toast.error('Transfer failed') }
  }

  const handleSnooze = async (hours) => {
    const until = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString()
    try {
      await api.patch(`/tickets/${ticket._id}/snooze`, { until })
      toast.success(`Snoozed for ${hours} hours`)
      onUpdate()
    } catch { toast.error('Snooze failed') }
  }

  const isExternalSender = ticket.source === 'email'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 lg:h-full lg:min-h-0">
      {/* Main content */}
      <div className="flex flex-col lg:min-h-0">
        <div className="flex-1 lg:min-h-0 lg:overflow-y-auto space-y-4 lg:pr-1">
        {/* Header */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <StatusBadge status={ticket.status} />
                  <SLATimer deadline={ticket.slaDeadline} />
                  {ticket.assignedTo && (
                    <Badge variant="secondary" className="text-[10px] gap-1">
                      {ticket.assignedTo.name}
                    </Badge>
                  )}
                  {ticket.isSpam && <Badge variant="destructive" className="text-[10px]">SPAM</Badge>}
                </div>
                <h1 className="text-lg font-semibold text-foreground">{ticket.subject}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <TagManager ticketId={ticket._id} tags={ticket.tags || []} onUpdate={onUpdate} />
                </div>
              </div>

              {isSupport && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <Select value={ticket.status} onValueChange={handleStatusChange} disabled={statusUpdating}>
                    <SelectTrigger className="w-[130px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon" className="h-8 w-8" aria-label="More actions">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={handleSpam}>
                        <Ban className="h-4 w-4 mr-2" />{ticket.isSpam ? 'Unmark spam' : 'Mark as spam'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleSnooze(4)}>
                        <Clock className="h-4 w-4 mr-2" />Snooze 4h
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSnooze(24)}>
                        <Clock className="h-4 w-4 mr-2" />Snooze 24h
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {['Payments', 'Core Magento Dev', 'Frontend UI', 'Support Ops']
                        .filter(d => d !== ticket.department)
                        .map(dept => (
                          <DropdownMenuItem key={dept} onClick={() => handleTransfer(dept)}>
                            <ArrowRightLeft className="h-4 w-4 mr-2" />Transfer → {dept}
                          </DropdownMenuItem>
                        ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => window.open(`/tickets/${ticket._id}`, '_blank')}>
                        <ExternalLink className="h-4 w-4 mr-2" />Open in new window
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>

            {isSupport && (
              <>
                <Separator className="my-3" />
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Assigned:</span>
                    <Select value={ticket.assignedTo?._id || 'unassigned'} onValueChange={handleAssign}>
                      <SelectTrigger className="w-[140px] h-7 text-xs">
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassign">Unassigned</SelectItem>
                        {agents.map(a => <SelectItem key={a._id} value={a._id}>{a.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs flex-1">
                    <MetaField label="Extension" value={ticket.matchedExtension || ticket.extension} />
                    <MetaField label="Magento" value={ticket.magentoVersion || '—'} />
                    <MetaField label="Department" value={ticket.department || 'Unassigned'} />
                    <MetaField label="Priority" value={ticket.priority || '—'} />
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Security warning for email */}
        {isExternalSender && (
          <Alert className="border-yellow-300 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800 text-xs">
              Be careful with this email! Do not share any sensitive information without additional verification.
              We couldn't verify that the sender of this email is who they claim to be.
            </AlertDescription>
          </Alert>
        )}

        {/* Email headers */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <Avatar name={ticket.clientName} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{ticket.clientName}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(ticket.createdAt)}</span>
                </div>
                {ticket.source === 'email' && (
                  <div className="text-xs text-muted-foreground space-y-0.5 mt-1">
                    <p>Subject: {ticket.subject} {ticket.token && `- [${ticket.token}]`}</p>
                    <p>From: {ticket.clientName} &lt;{ticket.clientEmail}&gt;</p>
                    <p>To: support@company.com</p>
                    {ticket.clientEmail && <p>Reply to: {ticket.clientName} &lt;{ticket.clientEmail}&gt;</p>}
                  </div>
                )}
                <div className="mt-3 text-sm text-foreground whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                  <div className={cn(!showFullMail && 'relative max-h-32 overflow-hidden')}>
                    <LinkifiedText text={ticket.body} />
                    {!showFullMail && (
                      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-card to-transparent pointer-events-none" />
                    )}
                  </div>
                  {(ticket.body?.length || 0) > 220 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 mt-1 px-2 text-xs text-muted-foreground"
                      onClick={() => setShowFullMail(v => !v)}
                    >
                      {showFullMail ? (
                        <><ChevronUp className="h-3.5 w-3.5 mr-1" />Show less</>
                      ) : (
                        <><ChevronDown className="h-3.5 w-3.5 mr-1" />Show full mail</>
                      )}
                    </Button>
                  )}
                </div>

                {isSupport && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center gap-1 flex-wrap">
                      <Button
                        size="sm"
                        className="h-8 text-xs bg-orange-500 hover:bg-orange-600 text-white"
                        onClick={focusComposer}
                      >
                        <Reply className="h-3.5 w-3.5 mr-1.5" />Reply to all
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={focusComposer} aria-label="Reply">
                        <CornerUpLeft className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Forward" onClick={() => window.open(`mailto:?subject=Fwd: ${encodeURIComponent(ticket.subject)}&body=${encodeURIComponent(ticket.body || '')}`)}>
                        <CornerUpRight className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Copy email body" onClick={copyBody}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Conversation */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Conversation</CardTitle>
          </CardHeader>
          <CardContent>
            <ConversationThread conversation={ticket.conversation || []} isSupport={isSupport} className="min-h-[200px]" />
          </CardContent>
        </Card>
        </div>

        {/* Sticky composer — always pinned to the bottom */}
        <div className="shrink-0 pt-3">
          <ReplyComposer
            ref={composerRef}
            ticketId={ticket._id}
            onReplySent={onUpdate}
            placeholder={isSupport ? 'Write a reply...' : 'Type your reply...'}
            showAiGenerate={isSupport}
          />
        </div>
      </div>

      {/* Right sidebar — independent scroll */}
      {isSupport && (
        <div className="min-h-0 lg:overflow-y-auto lg:h-full space-y-4 pr-1">
          <RequesterPanel ticket={ticket} />
          <AIBriefPanel ticket={ticket} />
          <CustomerHistoryPanel email={ticket.clientEmail} currentTicketId={ticket._id} />
        </div>
      )}
    </div>
  )
}

function MetaField({ label, value }) {
  return (
    <div>
      <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</span>
      <p className="font-medium">{value || '—'}</p>
    </div>
  )
}

function LinkifiedText({ text }) {
  if (!text) return null
  const urlRegex = /(https?:\/\/[^\s]+)/g
  const parts = text.split(urlRegex)
  return (
    <>
      {parts.map((part, i) =>
        urlRegex.test(part) ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
            {part}
          </a>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}
