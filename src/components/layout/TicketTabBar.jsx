import { useNavigate } from 'react-router-dom'
import { useUIStore } from '@/store/uiStore'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

export default function TicketTabBar() {
  const { openTabs, activeTabId, setActiveTab, closeTab } = useUIStore()
  const navigate = useNavigate()

  if (openTabs.length === 0) return null

  const handleTabClick = (tab) => {
    setActiveTab(tab._id)
    navigate(`/tickets/${tab._id}`)
  }

  const handleClose = (e, tabId) => {
    e.stopPropagation()
    const remaining = openTabs.filter(t => t._id !== tabId)
    closeTab(tabId)
    if (activeTabId === tabId) {
      if (remaining.length > 0) {
        navigate(`/tickets/${remaining[remaining.length - 1]._id}`)
      } else {
        navigate('/')
      }
    }
  }

  return (
    <div className="border-b bg-muted/20 flex items-center overflow-x-auto px-2 gap-0.5">
      {openTabs.map((tab) => (
        <button
          key={tab._id}
          onClick={() => handleTabClick(tab)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 text-xs border-b-2 transition-colors whitespace-nowrap max-w-[180px] group',
            activeTabId === tab._id
              ? 'border-primary text-foreground bg-background'
              : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-accent/30'
          )}
          aria-label={`Tab: ${tab.subject || tab.token}`}
        >
          <span className="truncate">{tab.clientName || tab.token}</span>
          <button
            onClick={(e) => handleClose(e, tab._id)}
            className="opacity-0 group-hover:opacity-100 hover:bg-accent rounded p-0.5 transition-opacity shrink-0"
            aria-label={`Close tab ${tab.token}`}
          >
            <X className="h-3 w-3" />
          </button>
        </button>
      ))}
    </div>
  )
}
