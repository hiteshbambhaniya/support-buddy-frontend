import { create } from 'zustand'

export const useUIStore = create((set, get) => ({
  sidebarCollapsed: JSON.parse(localStorage.getItem('sidebarCollapsed') || 'false'),

  toggleSidebar: () => set((state) => {
    const next = !state.sidebarCollapsed
    localStorage.setItem('sidebarCollapsed', JSON.stringify(next))
    return { sidebarCollapsed: next }
  }),

  // Multi-tab system
  openTabs: [],
  activeTabId: null,

  openTab: (ticket) => set((state) => {
    const exists = state.openTabs.find(t => t._id === ticket._id)
    if (exists) return { activeTabId: ticket._id }
    const tabs = [...state.openTabs, { _id: ticket._id, token: ticket.token, subject: ticket.subject, clientName: ticket.clientName }]
    if (tabs.length > 8) tabs.shift()
    return { openTabs: tabs, activeTabId: ticket._id }
  }),

  closeTab: (ticketId) => set((state) => {
    const tabs = state.openTabs.filter(t => t._id !== ticketId)
    let activeTabId = state.activeTabId
    if (activeTabId === ticketId) {
      activeTabId = tabs.length > 0 ? tabs[tabs.length - 1]._id : null
    }
    return { openTabs: tabs, activeTabId }
  }),

  setActiveTab: (ticketId) => set({ activeTabId: ticketId }),
}))
