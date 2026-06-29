import { useState } from 'react'
import { toast } from 'sonner'
import api from '@/utils/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Label } from '@/components/ui/label'
import { Sparkles, Send, RotateCcw, X, Loader2, AlertTriangle, Mail, MessageSquare } from 'lucide-react'

export default function GenerateReplyPanel({ ticket, onReplySent }) {
  const [draft, setDraft] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [attemptNumber, setAttemptNumber] = useState(1)
  const [error, setError] = useState(null)

  const handleGenerate = async () => {
    setIsGenerating(true)
    setError(null)
    try {
      const res = await api.post(
        `/tickets/${ticket._id}/generate-reply?attempt=${attemptNumber}`
      )
      setDraft(res.data.draft)
    } catch {
      setError('Failed to generate reply. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRegenerate = () => {
    setAttemptNumber((prev) => prev + 1)
    handleGenerate()
  }

  const handleSend = async () => {
    if (!draft.trim()) return
    setIsSending(true)
    setError(null)
    try {
      await api.post(`/tickets/${ticket._id}/reply`, { replyText: draft })
      setDraft('')
      setAttemptNumber(1)
      toast.success('Reply sent successfully')
      if (onReplySent) onReplySent()
    } catch {
      setError('Failed to send reply.')
    } finally {
      setIsSending(false)
    }
  }

  const ChannelIcon = ticket.source === 'email' ? Mail : MessageSquare
  const channelLabel = ticket.source === 'email' ? 'Sending via email' : 'Sending via portal'

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          Generate Reply
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!draft && (
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating... (may take up to 30s)
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate AI Reply
              </>
            )}
          </Button>
        )}

        {draft && (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                AI Draft — review and edit before sending
              </Label>
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={10}
                className="font-mono text-sm"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ChannelIcon className="h-3 w-3" />
              <span>{channelLabel}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleSend}
                disabled={isSending || !draft.trim()}
                size="sm"
              >
                {isSending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                {isSending ? 'Sending...' : 'Send Reply'}
              </Button>
              <Button
                onClick={handleRegenerate}
                disabled={isGenerating}
                variant="secondary"
                size="sm"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Regenerate
              </Button>
              <Button
                onClick={() => setDraft('')}
                variant="ghost"
                size="sm"
              >
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
