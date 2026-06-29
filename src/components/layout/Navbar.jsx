import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useTicketStore } from '@/store/ticketStore'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LogOut, User, ChevronDown, Plus, Bell, Mail, AlertTriangle, Inbox } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const { counts } = useTicketStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const slaBreached = counts?.slaBreached || 0
  const openCount = counts?.open || 0
  const notifications = slaBreached + (counts?.assignedToMe || 0)

  return (
    <nav className="border-b bg-card px-4 sm:px-6 h-12 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-primary tracking-tight">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm">
            MT
          </span>
          <span className="hidden sm:inline">Triage</span>
        </Link>
        <span className="text-xs text-muted-foreground hidden md:inline border-l pl-3">
          SupportBuddy AI
        </span>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <TooltipProvider delayDuration={0}>
          {/* Quick: new ticket */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" asChild aria-label="New ticket">
                <Link to="/submit"><Plus className="h-4 w-4" /></Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>New ticket</TooltipContent>
          </Tooltip>

          {/* Open inbox shortcut */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 relative" asChild aria-label="Open tickets">
                <Link to="/">
                  <Inbox className="h-4 w-4" />
                  {openCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-semibold flex items-center justify-center">
                      {openCount > 99 ? '99+' : openCount}
                    </span>
                  )}
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Open tickets</TooltipContent>
          </Tooltip>

          {/* Mailbox shortcut */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" asChild aria-label="Mailbox">
                <Link to="/mailbox"><Mail className="h-4 w-4" /></Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Mailbox</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 relative" aria-label="Notifications">
              <Bell className="h-4 w-4" />
              {notifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-semibold flex items-center justify-center">
                  {notifications > 99 ? '99+' : notifications}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications === 0 ? (
              <div className="px-2 py-6 text-center text-xs text-muted-foreground">
                You're all caught up
              </div>
            ) : (
              <>
                {slaBreached > 0 && (
                  <DropdownMenuItem onClick={() => navigate('/')} className="gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                    <span className="text-xs">{slaBreached} ticket{slaBreached > 1 ? 's' : ''} breached SLA</span>
                  </DropdownMenuItem>
                )}
                {counts?.assignedToMe > 0 && (
                  <DropdownMenuItem onClick={() => navigate('/')} className="gap-2">
                    <Mail className="h-4 w-4 text-blue-500 shrink-0" />
                    <span className="text-xs">{counts.assignedToMe} assigned to you</span>
                  </DropdownMenuItem>
                )}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2 h-8 pl-1.5">
                <Avatar name={user.name} size="xs" />
                <span className="text-sm font-medium hidden sm:inline">{user.name}</span>
                <Badge variant="secondary" className="text-[10px] uppercase hidden md:inline-flex">
                  {user.role}
                </Badge>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button size="sm" asChild>
            <Link to="/login">Login</Link>
          </Button>
        )}
      </div>
    </nav>
  )
}
