import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { toast } from 'sonner'
import api from '@/utils/api'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command'
import { Send, Loader2, FileText, Sparkles, Wand2 } from 'lucide-react'

const ReplyComposer = forwardRef(function ReplyComposer(
  { ticketId, onReplySent, placeholder = 'Type your reply...', isClient = false, showAiGenerate = false },
  ref
) {
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [attemptNumber, setAttemptNumber] = useState(1)
  const [templates, setTemplates] = useState([])
  const [templateOpen, setTemplateOpen] = useState(false)
  const textareaRef = useRef(null)

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
  }))

  const autoResize = () => {
    const el = textareaRef.current
    if (!el) return
    // Reset to auto first so scrollHeight recalculates
    el.style.height = '0px'
    const newHeight = Math.max(el.scrollHeight + 2, 96)
    el.style.height = `${newHeight}px`
  }

  useEffect(() => {
    // Use requestAnimationFrame to ensure DOM has painted with new value
    requestAnimationFrame(autoResize)
  }, [message])

  useEffect(() => {
    if (!isClient) {
      api.get('/canned-responses').then(res => setTemplates(res.data.responses || [])).catch(() => {})
    }
  }, [isClient])

  const handleGenerateAI = async () => {
    setIsGenerating(true)
    try {
      const res = await api.post(
        `/tickets/${ticketId}/generate-reply?attempt=${attemptNumber}`
      )
      setMessage(res.data.draft)
      setAttemptNumber((prev) => prev + 1)
      toast.success('AI draft ready — review before sending')
    } catch {
      toast.error('Failed to generate AI reply')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSend = async () => {
    const text = message.trim()
    if (!text) return

    setIsSending(true)
    try {
      const endpoint = isClient
        ? `/tickets/${ticketId}/client-reply`
        : `/tickets/${ticketId}/reply`
      await api.post(endpoint, { replyText: text })
      setMessage('')
      setAttemptNumber(1)
      toast.success('Reply sent')
      if (onReplySent) onReplySent()
    } catch {
      toast.error('Failed to send reply')
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (isGenerating) {
      e.preventDefault()
      return
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSend()
    }
  }

  const insertTemplate = (body) => {
    setMessage(prev => prev ? `${prev}\n\n${body}` : body)
    setTemplateOpen(false)
  }

  const locked = isGenerating

  return (
    <div
      className={cn(
        'space-y-3 rounded-xl border bg-card p-3 shadow-sm transition-shadow',
        isGenerating && 'ai-active-ring'
      )}
    >
      <div className="relative">
        <Textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isGenerating ? '' : placeholder}
          disabled={locked}
          readOnly={locked}
          aria-busy={isGenerating}
          className={cn(
            'resize-none min-h-[96px] transition-colors',
            locked && 'opacity-60 cursor-not-allowed'
          )}
          aria-label="Reply message"
        />

        {/* AI generating overlay */}
        {isGenerating && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-md ai-shimmer-overlay backdrop-blur-[1px]">
            <div className="flex items-center gap-2 text-sm font-medium text-violet-700">
              <Wand2 className="h-4 w-4 animate-pulse" />
              <span>AI is drafting a reply</span>
              <span className="flex gap-1">
                <span className="ai-dot h-1.5 w-1.5 rounded-full bg-fuchsia-500" style={{ animationDelay: '0ms' }} />
                <span className="ai-dot h-1.5 w-1.5 rounded-full bg-violet-500" style={{ animationDelay: '160ms' }} />
                <span className="ai-dot h-1.5 w-1.5 rounded-full bg-indigo-500" style={{ animationDelay: '320ms' }} />
              </span>
            </div>
            <div className="w-2/3 space-y-2 px-4">
              <div className="ai-shimmer-overlay h-2 w-full rounded-full bg-muted" />
              <div className="ai-shimmer-overlay h-2 w-5/6 rounded-full bg-muted" />
              <div className="ai-shimmer-overlay h-2 w-4/6 rounded-full bg-muted" />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:inline">
            {isGenerating ? 'Input locked while generating' : 'Ctrl+Enter to send'}
          </span>
          {!isClient && templates.length > 0 && (
            <Popover open={templateOpen} onOpenChange={setTemplateOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 text-xs" disabled={locked} aria-label="Insert template">
                  <FileText className="h-3.5 w-3.5 mr-1" />
                  Templates
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search templates..." />
                  <CommandList>
                    <CommandEmpty>No templates found.</CommandEmpty>
                    <CommandGroup>
                      {templates.map(t => (
                        <CommandItem
                          key={t._id}
                          onSelect={() => insertTemplate(t.body)}
                          className="flex flex-col items-start gap-0.5"
                        >
                          <span className="font-medium text-sm">{t.title}</span>
                          <span className="text-xs text-muted-foreground truncate max-w-full">
                            {t.body.substring(0, 60)}...
                          </span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          )}
        </div>

        <div className="flex items-center gap-2">
          {showAiGenerate && (
            <Button
              size="sm"
              className="ai-generate-btn h-8 rounded-full px-3.5 text-xs font-semibold"
              onClick={handleGenerateAI}
              disabled={isGenerating || isSending}
              aria-label="Generate reply with AI"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              )}
              {isGenerating ? 'Generating…' : attemptNumber > 1 ? 'Regenerate with AI' : 'Generate with AI'}
            </Button>
          )}
          <Button onClick={handleSend} disabled={isSending || locked || !message.trim()} size="sm" className="h-8">
            {isSending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="mr-1.5 h-3.5 w-3.5" />
            )}
            {isSending ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </div>
    </div>
  )
})

export default ReplyComposer
