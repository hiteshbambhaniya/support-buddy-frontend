import PriorityBadge from '@/components/ui/PriorityBadge'
import ChannelBadge from '@/components/ui/ChannelBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { Brain, CheckCircle, XCircle } from 'lucide-react'

export default function AIBriefPanel({ ticket }) {
  const triage = ticket.aiTriageJson

  if (!triage) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Analysis
            <Badge variant="secondary" className="text-[10px]">Internal</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Skeleton className="h-4 w-4 rounded-full" />
            <span>AI analysis pending...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Brain className="h-4 w-4" />
          AI Analysis
          <Badge variant="secondary" className="text-[10px]">Internal</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <BriefRow label="Extension matched">
          <span className="font-medium text-sm">{triage.matched_extension}</span>
          {triage.extraction_confidence && (
            <Badge
              variant="outline"
              className={cn(
                'ml-2 text-[10px]',
                triage.extraction_confidence === 'High' && 'border-emerald-300 bg-emerald-50 text-emerald-700',
                triage.extraction_confidence === 'Medium' && 'border-yellow-300 bg-yellow-50 text-yellow-700',
                triage.extraction_confidence === 'Low' && 'border-red-300 bg-red-50 text-red-700'
              )}
            >
              {triage.extraction_confidence}
            </Badge>
          )}
        </BriefRow>

        <Separator />

        <BriefRow label="Root cause">
          <span className="text-sm">{triage.root_cause || 'Investigating...'}</span>
        </BriefRow>

        <BriefRow label="Priority">
          <PriorityBadge priority={ticket.priority} />
        </BriefRow>

        <BriefRow label="Department">
          <span className="text-sm font-medium">{ticket.department}</span>
        </BriefRow>

        <Separator />

        <BriefRow label="Self-solvable">
          <div className="flex items-center gap-1.5 text-sm">
            {triage.is_self_solvable ? (
              <>
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <span className="text-emerald-700">Yes — client can self-resolve</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 text-orange-600" />
                <span className="text-orange-700">No — agent required</span>
              </>
            )}
          </div>
        </BriefRow>

        {triage.extracted_error_codes?.length > 0 && (
          <BriefRow label="Error codes">
            <div className="flex flex-wrap gap-1">
              {triage.extracted_error_codes.map((code) => (
                <Badge key={code} variant="outline" className="font-mono text-[10px] border-red-200 bg-red-50 text-red-700">
                  {code}
                </Badge>
              ))}
            </div>
          </BriefRow>
        )}

        <BriefRow label="Source channel">
          <ChannelBadge source={ticket.source} />
        </BriefRow>
      </CardContent>
    </Card>
  )
}

function BriefRow({ label, children }) {
  return (
    <div className="space-y-1">
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
        {label}
      </span>
      <div>{children}</div>
    </div>
  )
}
