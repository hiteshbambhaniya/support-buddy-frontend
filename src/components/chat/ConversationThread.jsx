import MessageBubble from './MessageBubble'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageSquare } from 'lucide-react'

export default function ConversationThread({ conversation, isSupport, className = 'h-[500px]' }) {
  if (!conversation || conversation.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <MessageSquare className="h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">No messages yet</p>
      </div>
    )
  }

  return (
    <div className={className}>
      <ScrollArea className="h-full pr-2">
        <div className="space-y-3 py-2">
          {conversation.map((msg, i) => (
            <MessageBubble
              key={msg._id || i}
              message={msg}
              isOwn={msg.role === 'support'}
              isSystem={msg.role === 'system'}
              showChannel={isSupport}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
