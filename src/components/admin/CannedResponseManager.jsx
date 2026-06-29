import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Plus, Pencil, Trash2, FileText } from 'lucide-react'
import api from '@/utils/api'

export default function CannedResponseManager() {
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [editItem, setEditItem] = useState(null)
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => { fetchResponses() }, [])

  const fetchResponses = async () => {
    try {
      const res = await api.get('/canned-responses')
      setResponses(res.data.responses || [])
    } catch {
      toast.error('Failed to load templates')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (data) => {
    try {
      if (editItem) {
        await api.put(`/canned-responses/${editItem._id}`, data)
        toast.success('Template updated')
      } else {
        await api.post('/canned-responses', data)
        toast.success('Template created')
      }
      setFormOpen(false)
      setEditItem(null)
      fetchResponses()
    } catch {
      toast.error('Failed to save template')
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/canned-responses/${id}`)
      toast.success('Template deleted')
      fetchResponses()
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Canned Responses
        </CardTitle>
        <Dialog open={formOpen} onOpenChange={(open) => { setFormOpen(open); if (!open) setEditItem(null) }}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={() => { setEditItem(null); setFormOpen(true) }}>
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add Template
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editItem ? 'Edit Template' : 'New Template'}</DialogTitle>
            </DialogHeader>
            <TemplateForm
              initial={editItem}
              onSave={handleSave}
              onCancel={() => setFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : responses.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No templates yet. Create one to get started.</p>
        ) : (
          <div className="space-y-2">
            {responses.map(r => (
              <div key={r._id} className="flex items-start justify-between p-3 border rounded-md hover:bg-muted/30 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{r.title}</span>
                    <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{r.category}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{r.body.substring(0, 100)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => { setEditItem(r); setFormOpen(true) }}
                    aria-label={`Edit ${r.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(r._id)}
                    aria-label={`Delete ${r.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function TemplateForm({ initial, onSave, onCancel }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [body, setBody] = useState(initial?.body || '')
  const [category, setCategory] = useState(initial?.category || 'General')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) {
      toast.error('Title and body are required')
      return
    }
    onSave({ title: title.trim(), body: body.trim(), category: category.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="tpl-title">Title</Label>
        <Input id="tpl-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Payment issue response" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tpl-category">Category</Label>
        <Input id="tpl-category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g., General" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tpl-body">Response body</Label>
        <Textarea id="tpl-body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="Template text..." />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  )
}
