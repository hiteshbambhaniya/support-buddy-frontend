import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import ColorTag from '@/components/ui/ColorTag'
import { Plus, Tag } from 'lucide-react'
import api from '@/utils/api'
import { useMailboxStore } from '@/store/mailboxStore'

// Common workflow tags for triaging the shared mailbox
const SUGGESTED_TAGS = ['open', 'working', 'waiting', 'done', 'spam', 'follow-up']

export default function MailboxTagEditor({ emailId, tags = [] }) {
  const [open, setOpen] = useState(false)
  const [newTag, setNewTag] = useState('')
  const { updateEmailTags } = useMailboxStore()

  const handleAdd = async (tag) => {
    const tagValue = (tag || newTag).trim().toLowerCase()
    if (!tagValue) return
    try {
      const res = await api.post(`/mailbox/${emailId}/tags`, { tag: tagValue })
      updateEmailTags(emailId, res.data.tags)
      setNewTag('')
      setOpen(false)
    } catch {
      toast.error('Failed to add tag')
    }
  }

  const handleRemove = async (tag) => {
    try {
      const res = await api.delete(`/mailbox/${emailId}/tags/${encodeURIComponent(tag)}`)
      updateEmailTags(emailId, res.data.tags)
    } catch {
      toast.error('Failed to remove tag')
    }
  }

  const availableSuggestions = SUGGESTED_TAGS.filter((t) => !tags.includes(t))

  return (
    <div className="flex items-center gap-1 flex-wrap" onClick={(e) => e.stopPropagation()}>
      <Tag className="h-3 w-3 text-muted-foreground shrink-0" />
      {tags.map((tag) => (
        <ColorTag key={tag} tag={tag} onRemove={handleRemove} />
      ))}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-5 px-1.5 text-[10px] text-muted-foreground gap-0.5">
            <Plus className="h-2.5 w-2.5" />Tag
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-52 p-3" align="start">
          <div className="space-y-2">
            <div className="flex gap-1">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Tag name..."
                className="h-7 text-xs"
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                aria-label="New tag"
              />
              <Button size="sm" className="h-7 text-xs px-2" onClick={() => handleAdd()}>+</Button>
            </div>
            {availableSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {availableSuggestions.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleAdd(tag)}
                    className="text-[10px] px-1.5 py-0.5 bg-muted rounded hover:bg-accent transition-colors capitalize"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
