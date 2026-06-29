import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import api from '@/utils/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { AlertTriangle, Loader2, CheckCircle2, User, Mail, FileText, Settings, AlertCircle } from 'lucide-react'

const MAGENTO_VERSIONS = ['2.4.7', '2.4.6', '2.4.5', '2.4.4', '2.4.3', '2.3.x']
const SEVERITY_OPTIONS = [
  { value: 'High', label: 'High — Site down or critical functionality broken', icon: '🔴' },
  { value: 'Medium', label: 'Medium — Feature not working but site operational', icon: '🟡' },
  { value: 'Low', label: 'Low — Minor issue or question', icon: '🟢' },
]

export default function SubmitTicketForm({ defaultName = '', defaultEmail = '' }) {
  const [extensions, setExtensions] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({
    name: defaultName,
    email: defaultEmail,
    extension: '',
    magentoVersion: '',
    extensionVersion: '',
    severity: 'Medium',
    subject: '',
    description: '',
  })

  useEffect(() => {
    if (defaultName) setForm(f => ({ ...f, name: defaultName }))
    if (defaultEmail) setForm(f => ({ ...f, email: defaultEmail }))
  }, [defaultName, defaultEmail])

  useEffect(() => {
    api.get('/extensions')
      .then((res) => setExtensions(res.data.extensions || res.data))
      .catch(() => setExtensions([]))
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSelectChange = (name, value) => {
    setForm({ ...form, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const res = await api.post('/tickets', form)
      setSuccess(res.data.tckToken || res.data.token)
      toast.success('Ticket submitted successfully')
      setForm({
        name: defaultName,
        email: defaultEmail,
        extension: '',
        magentoVersion: '',
        extensionVersion: '',
        severity: 'Medium',
        subject: '',
        description: '',
      })
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0] || 'Failed to submit ticket.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <Card className="border-emerald-200 bg-emerald-50/30">
        <CardContent className="text-center py-16">
          <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto mb-5" />
          <h2 className="text-2xl font-bold text-foreground mb-2">Ticket Submitted Successfully</h2>
          <p className="text-muted-foreground mb-2">Your ticket reference number is:</p>
          <p className="font-mono text-2xl font-bold text-primary mb-4">{success}</p>
          <p className="text-sm text-muted-foreground mb-8 max-w-md mx-auto">
            You'll receive an email confirmation shortly. Keep this reference number to track your ticket status.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button onClick={() => setSuccess(null)} variant="outline">Submit Another</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Section 1: Contact Info */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name <span className="text-destructive">*</span></Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address <span className="text-destructive">*</span></Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="john@company.com"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Issue Details */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Issue Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject <span className="text-destructive">*</span></Label>
            <Input
              id="subject"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              placeholder="e.g., Payment gateway returns error 500 on checkout"
              required
            />
            <p className="text-[11px] text-muted-foreground">A clear, one-line summary of the issue</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description <span className="text-destructive">*</span></Label>
            <Textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder={"Describe the issue in detail:\n\n• What happened?\n• When did it start?\n• Any error messages?\n• Steps to reproduce\n• What you've already tried"}
              rows={8}
              required
              minLength={50}
              className="resize-y"
            />
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-muted-foreground">Minimum 50 characters — more detail helps us resolve faster</p>
              <span className={`text-[11px] ${form.description.length < 50 ? 'text-destructive' : 'text-muted-foreground'}`}>
                {form.description.length}/50 min
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Severity <span className="text-destructive">*</span></Label>
            <Select value={form.severity} onValueChange={(v) => handleSelectChange('severity', v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SEVERITY_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    <span className="flex items-center gap-2">
                      <span>{s.icon}</span>
                      <span>{s.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Technical Details */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Settings className="h-4 w-4 text-muted-foreground" />
            Technical Details
            <span className="text-[10px] text-muted-foreground font-normal">(helps us diagnose faster)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Affected Extension <span className="text-destructive">*</span></Label>
              <Select value={form.extension} onValueChange={(v) => handleSelectChange('extension', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select extension" />
                </SelectTrigger>
                <SelectContent>
                  {extensions.map((ext) => (
                    <SelectItem key={ext.name || ext} value={ext.name || ext}>
                      {ext.displayName || ext.name || ext}
                    </SelectItem>
                  ))}
                  <SelectItem value="other">Other / Not listed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Magento Version</Label>
              <Select value={form.magentoVersion} onValueChange={(v) => handleSelectChange('magentoVersion', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select version" />
                </SelectTrigger>
                <SelectContent>
                  {MAGENTO_VERSIONS.map((v) => (
                    <SelectItem key={v} value={v}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="extensionVersion">Extension Version</Label>
              <Input
                id="extensionVersion"
                name="extensionVersion"
                value={form.extensionVersion}
                onChange={handleChange}
                placeholder="e.g., 1.8.2"
              />
            </div>
          </div>

          <Alert className="bg-muted/50 border-muted">
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
            <AlertDescription className="text-xs text-muted-foreground">
              You can find your extension and Magento version in Admin → Stores → Configuration or via <code className="bg-muted px-1 rounded">composer show</code>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Submit */}
      <Button type="submit" disabled={isSubmitting} size="lg" className="w-full">
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isSubmitting ? 'Submitting your ticket...' : 'Submit Support Ticket'}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        By submitting, you'll receive an email confirmation with your ticket reference number.
      </p>
    </form>
  )
}
