import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useTicketStore } from '@/store/ticketStore'
import { useTemporalStore } from '@/store/temporalStore'
import { useUIStore } from '@/store/uiStore'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  LayoutList, User, UserX, Inbox, CheckCircle, Clock, Ban,
  Settings, AlertTriangle, Search, PanelLeftClose, PanelLeft,
  Sparkles, Archive, X, Flame, ArrowUp,
  CreditCard, Code, Layout, Headphones,
} from 'lucide-react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import ColorTag from '@/components/ui/ColorTag'
import api from '@/utils/api'

const DEPARTMENTS = [
  { value: 'Payments', label: 'Payments', icon: CreditCard },
  { value: 'Core Magento Dev', label: 'Core Magento Dev', icon: Code },
  { value: 'Frontend UI', label: 'Frontend UI', icon: Layout },
  { value: 'Support Ops', label: 'Support Ops', icon: Headphones },
]

export default function Sidebar() {
  const { user } = useAuthStore()
  const { counts, setCounts, filters, setView, setFilters } = useTicketStore()
  const { currentMode } = useTemporalStore()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const navigate = useNavigate()
  const location = useLocation()

  // Switch queue view and ensure we're on the list page so the change is visible
  const goToView = (view) => {
    setView(view)
    if (location.pathname !== '/') navigate('/')
  }

  useEffect(() => {
    fetchCounts()
    const interval = setInterval(fetchCounts, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchCounts = async () => {
    try {
      const res = await api.get('/tickets/counts')
      setCounts(res.data)
    } catch {
      // silent
    }
  }

  const noViewAxis = !filters.status && !filters.assignedTo && !filters.tag &&
    !filters.slaBreached && !filters.department && !filters.priority

  const v = {
    me: filters.assignedTo === 'me',
    unassigned: filters.assignedTo === 'unassigned',
    all: noViewAxis,
    open: filters.status === 'open',
    working: filters.status === 'in-progress',
    resolved: filters.status === 'resolved',
    closed: filters.status === 'closed',
    spam: filters.status === 'spam',
    sla: !!filters.slaBreached,
  }

  return (
    <TooltipProvider delayDuration={0}>
      <aside className={cn(
        'border-r bg-card flex flex-col transition-all duration-200 shrink-0 h-full overflow-hidden',
        sidebarCollapsed ? 'w-14' : 'w-64'
      )}>
        {/* Header */}
        <div className={cn(
          'flex items-center h-12 px-3 border-b shrink-0',
          sidebarCollapsed ? 'justify-center' : 'justify-between'
        )}>
          {!sidebarCollapsed && (
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tickets
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
        </div>

        {/* Search */}
        {!sidebarCollapsed ? (
          <div className="px-3 py-2.5">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tickets..."
                className="pl-9 pr-8 h-9 text-sm"
                value={filters.search}
                onChange={(e) => setFilters({ search: e.target.value })}
                aria-label="Search tickets"
              />
              {filters.search && (
                <button
                  onClick={() => setFilters({ search: '' })}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleSidebar} aria-label="Search">
                  <Search className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Search</TooltipContent>
            </Tooltip>
          </div>
        )}

        <ScrollArea className="flex-1">
          <div className={cn('pb-3', sidebarCollapsed ? 'px-1.5 space-y-0.5' : 'px-2 space-y-0.5')}>
            {/* WORK — by ownership */}
            {!sidebarCollapsed && <SidebarSectionTitle title="Work" />}
            <SidebarItem
              icon={User}
              label="Assigned to me"
              count={counts?.assignedToMe}
              active={v.me}
              onClick={() => goToView({ assignedTo: 'me' })}
              collapsed={sidebarCollapsed}
            />
            <SidebarItem
              icon={UserX}
              label="Unassigned"
              count={counts?.unassigned}
              active={v.unassigned}
              onClick={() => goToView({ assignedTo: 'unassigned' })}
              collapsed={sidebarCollapsed}
            />
            <SidebarItem
              icon={LayoutList}
              label="All tickets"
              count={counts?.all}
              active={v.all}
              onClick={() => goToView({})}
              collapsed={sidebarCollapsed}
            />

            {/* STATUS */}
            {!sidebarCollapsed && <Separator className="my-2" />}
            {!sidebarCollapsed && <SidebarSectionTitle title="Status" />}
            <SidebarItem label="Open" count={counts?.open} active={v.open}
              onClick={() => goToView({ status: 'open' })} collapsed={sidebarCollapsed}
              icon={Inbox} dotColor="bg-red-500" />
            <SidebarItem label="Working" count={counts?.inProgress} active={v.working}
              onClick={() => goToView({ status: 'in-progress' })} collapsed={sidebarCollapsed}
              icon={Clock} dotColor="bg-purple-500" />
            <SidebarItem label="Resolved" count={counts?.resolved} active={v.resolved}
              onClick={() => goToView({ status: 'resolved' })} collapsed={sidebarCollapsed}
              icon={CheckCircle} dotColor="bg-emerald-500" />
            <SidebarItem label="Closed" count={counts?.closed} active={v.closed}
              onClick={() => goToView({ status: 'closed' })} collapsed={sidebarCollapsed}
              icon={Archive} dotColor="bg-gray-400" />

            {/* PRIORITY */}
            {!sidebarCollapsed && <Separator className="my-2" />}
            {!sidebarCollapsed && <SidebarSectionTitle title="Priority" />}
            <SidebarItem
              icon={Flame}
              label="Critical"
              count={counts?.priorityCounts?.Critical}
              active={filters.priority === 'Critical'}
              onClick={() => goToView({ priority: 'Critical' })}
              collapsed={sidebarCollapsed}
              dotColor="bg-red-600"
              urgent={counts?.priorityCounts?.Critical > 0}
            />
            <SidebarItem
              icon={ArrowUp}
              label="High"
              count={counts?.priorityCounts?.High}
              active={filters.priority === 'High'}
              onClick={() => goToView({ priority: 'High' })}
              collapsed={sidebarCollapsed}
              dotColor="bg-orange-500"
            />

            {/* DEPARTMENTS */}
            {!sidebarCollapsed && <Separator className="my-2" />}
            {!sidebarCollapsed && <SidebarSectionTitle title="Departments" />}
            {DEPARTMENTS.map((d) => (
              <SidebarItem
                key={d.value}
                icon={d.icon}
                label={d.label}
                count={counts?.departmentCounts?.[d.value]}
                active={filters.department === d.value}
                onClick={() => goToView({ department: d.value })}
                collapsed={sidebarCollapsed}
              />
            ))}

            {/* ATTENTION */}
            {!sidebarCollapsed && <Separator className="my-2" />}
            {!sidebarCollapsed && <SidebarSectionTitle title="Attention" />}
            <SidebarItem
              icon={AlertTriangle}
              label="SLA breached"
              count={counts?.slaBreached}
              active={v.sla}
              onClick={() => goToView({ slaBreached: true })}
              collapsed={sidebarCollapsed}
              dotColor="bg-red-600"
              urgent={counts?.slaBreached > 0}
            />
            <SidebarItem
              icon={Ban}
              label="Spam"
              count={counts?.spam}
              active={v.spam}
              onClick={() => goToView({ status: 'spam' })}
              collapsed={sidebarCollapsed}
              dotColor="bg-gray-500"
            />

            {/* TAGS */}
            {!sidebarCollapsed && counts?.tagCounts?.length > 0 && (
              <>
                <Separator className="my-2" />
                <SidebarSectionTitle title="Tags" />
                {counts.tagCounts.map(({ tag, count }) => (
                  <button
                    key={tag}
                    onClick={() => goToView({ tag })}
                    className={cn(
                      'w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors',
                      filters.tag === tag ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'
                    )}
                    aria-label={`Tag ${tag} ${count}`}
                  >
                    <ColorTag tag={tag} />
                    <span className="ml-auto text-xs tabular-nums text-muted-foreground">{count}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-2 shrink-0">
          {user?.role === 'admin' && (
            <SidebarNavItem to="/admin" icon={Settings} label="Settings" collapsed={sidebarCollapsed} />
          )}
          {!sidebarCollapsed ? (
            <div className="mt-1 px-2.5 py-2 rounded-md bg-muted/50">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'w-2 h-2 rounded-full',
                  currentMode === 'business' ? 'bg-emerald-500' : 'bg-orange-500'
                )} />
                <span className="text-xs font-medium">
                  {currentMode === 'business' ? 'Business Hours' : 'Off Hours'}
                </span>
                <Sparkles className="h-3 w-3 text-muted-foreground ml-auto" />
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                AI replies tuned to current mode
              </p>
            </div>
          ) : (
            <div className="flex justify-center py-1">
              <Tooltip>
                <TooltipTrigger>
                  <span className={cn(
                    'w-2.5 h-2.5 rounded-full block',
                    currentMode === 'business' ? 'bg-emerald-500' : 'bg-orange-500'
                  )} />
                </TooltipTrigger>
                <TooltipContent side="right">
                  {currentMode === 'business' ? 'Business Hours' : 'Off Hours'}
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  )
}

function SidebarSectionTitle({ title }) {
  return (
    <p className="px-2.5 pt-2 pb-1 text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/70">
      {title}
    </p>
  )
}

function SidebarItem({ icon: Icon, label, count, active, onClick, collapsed, dotColor, urgent }) {
  const content = (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center rounded-md text-sm transition-colors relative',
        collapsed ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-1.5',
        active
          ? 'bg-accent text-accent-foreground font-medium'
          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
      )}
      aria-label={`${label} ${count !== undefined ? count : ''}`}
    >
      {active && !collapsed && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-0.5 rounded-full bg-primary" />
      )}
      {dotColor ? (
        <span className={cn('w-2 h-2 rounded-full shrink-0', dotColor)} />
      ) : (
        <Icon className="h-4 w-4 shrink-0" />
      )}
      {!collapsed && (
        <>
          <span className="flex-1 truncate text-left">{label}</span>
          {count !== undefined && count !== null && count > 0 && (
            <span className={cn(
              'text-xs tabular-nums rounded-full px-1.5 py-0.5 min-w-[20px] text-center',
              urgent
                ? 'bg-red-100 text-red-700 font-semibold'
                : active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
            )}>
              {count}
            </span>
          )}
        </>
      )}
    </button>
  )

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="right" className="flex items-center gap-2">
          {label}
          {count !== undefined && count !== null && (
            <span className="text-xs bg-muted px-1.5 py-0.5 rounded">{count}</span>
          )}
        </TooltipContent>
      </Tooltip>
    )
  }

  return content
}

function SidebarNavItem({ to, icon: Icon, label, collapsed }) {
  const link = (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex items-center rounded-md text-sm font-medium transition-colors',
          collapsed ? 'h-9 w-9 justify-center' : 'gap-2.5 px-2.5 py-1.5',
          isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-accent/50'
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  )

  if (collapsed) {
    return (
      <div className="flex justify-center">
        <Tooltip>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
      </div>
    )
  }

  return link
}
