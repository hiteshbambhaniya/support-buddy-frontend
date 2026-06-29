import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import SubmitTicketForm from '@/components/tickets/SubmitTicketForm'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Avatar from '@/components/ui/Avatar'
import { LogIn } from 'lucide-react'

export default function SubmitTicketPage() {
  const { user } = useAuthStore()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Navbar */}
      <nav className="border-b bg-card px-6 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xl font-bold text-primary tracking-tight">
            MT Triage
          </Link>
          <Badge variant="outline" className="text-[10px] text-muted-foreground">
            Support
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <Avatar name={user.name} size="xs" />
              <span className="text-sm font-medium hidden sm:inline">{user.name}</span>
              <Button variant="outline" size="sm" asChild>
                <Link to={user.role === 'client' ? '/my-tickets' : '/'}>My Dashboard</Link>
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link to="/login"><LogIn className="h-3.5 w-3.5 mr-1.5" />Sign In</Link>
            </Button>
          )}
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">Submit a Support Ticket</h1>
          <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
            Describe your issue in detail and our team will get back to you as soon as possible.
          </p>
        </div>

        <SubmitTicketForm defaultName={user?.name} defaultEmail={user?.email} />
      </div>
    </div>
  )
}
