import { memo } from 'react'
import Avatar from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/badge'
import MailboxTagEditor from './MailboxTagEditor'
import { cn } from '@/lib/utils'
import { timeAgo } from '@/utils/helpers'

export default function MailboxTable({ emails }) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-3 text-xs font-medium text-muted-foreground w-[200px]">From</th>
              <th className="text-left p-3 text-xs font-medium text-muted-foreground">Subject</th>
              <th className="text-left p-3 text-xs font-medium text-muted-foreground w-[280px]">Tags</th>
              <th className="text-right p-3 text-xs font-medium text-muted-foreground w-[100px]">Received</th>
            </tr>
          </thead>
          <tbody>
            {emails.map((email) => (
              <MailboxRow key={email._id} email={email} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const MailboxRow = memo(function MailboxRow({ email }) {
  return (
    <tr className={cn('border-b transition-colors hover:bg-accent/30', !email.seen && 'bg-blue-50/40')}>
      <td className="p-3">
        <div className="flex items-center gap-2">
          <Avatar name={email.fromName || email.from} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-medium truncate max-w-[140px]">{email.fromName || email.from}</p>
            <p className="text-[10px] text-muted-foreground truncate max-w-[140px]">{email.from}</p>
          </div>
        </div>
      </td>
      <td className="p-3">
        <div className="min-w-0 flex items-center gap-2">
          {!email.seen && <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" aria-label="Unread" />}
          <span className="font-medium text-xs truncate max-w-[420px]">{email.subject}</span>
          {email.linkedTicketToken && (
            <Badge variant="outline" className="text-[9px] h-4 px-1 shrink-0">
              {email.linkedTicketToken}
            </Badge>
          )}
        </div>
      </td>
      <td className="p-3">
        <MailboxTagEditor emailId={email._id} tags={email.tags} />
      </td>
      <td className="p-3 text-right">
        <span className="text-[10px] text-muted-foreground whitespace-nowrap">
          {email.date ? timeAgo(email.date) : '—'}
        </span>
      </td>
    </tr>
  )
})
