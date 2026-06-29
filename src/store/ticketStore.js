import { create } from 'zustand'

export const useTicketStore = create((set, get) => ({
  tickets: [],
  activeTicket: null,
  filters: { status: 'open', department: '', priority: '', assignedTo: '', tag: '', search: '', sort: 'createdAt', order: 'desc' },
  pagination: { page: 1, total: 0, limit: 20 },
  isLoading: false,
  selectedIds: [],
  counts: null,
  agents: [],

  setTickets: (tickets) => set({ tickets }),
  setActiveTicket: (ticket) => set({ activeTicket: ticket }),
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters }, pagination: { ...get().pagination, page: 1 } }),
  // Navigation: switch the active queue (sidebar) while preserving sort/search refinements
  setView: (view) => set((state) => ({
    filters: {
      ...state.filters,
      status: '',
      assignedTo: '',
      tag: '',
      department: '',
      priority: '',
      slaBreached: false,
      ...view,
    },
    pagination: { ...state.pagination, page: 1 },
  })),
  resetFilters: () => set({ filters: { status: 'open', department: '', priority: '', assignedTo: '', tag: '', search: '', sort: 'createdAt', order: 'desc' } }),
  setPagination: (pagination) => set({ pagination: { ...get().pagination, ...pagination } }),
  setLoading: (isLoading) => set({ isLoading }),
  setCounts: (counts) => set({ counts }),
  setAgents: (agents) => set({ agents }),

  // Selection for bulk actions
  toggleSelect: (id) => set((state) => ({
    selectedIds: state.selectedIds.includes(id)
      ? state.selectedIds.filter(i => i !== id)
      : [...state.selectedIds, id]
  })),
  selectAll: () => set((state) => ({
    selectedIds: state.tickets.map(t => t._id)
  })),
  clearSelection: () => set({ selectedIds: [] }),

  updateTicketInList: (updatedTicket) =>
    set((state) => ({
      tickets: state.tickets.map((t) =>
        t._id === updatedTicket._id ? updatedTicket : t
      ),
    })),

  removeTicketFromList: (ticketId) =>
    set((state) => ({
      tickets: state.tickets.filter(t => t._id !== ticketId),
      selectedIds: state.selectedIds.filter(id => id !== ticketId)
    })),

  addConversationMessage: (ticketId, message) =>
    set((state) => ({
      activeTicket:
        state.activeTicket?._id === ticketId
          ? {
              ...state.activeTicket,
              conversation: [...state.activeTicket.conversation, message],
            }
          : state.activeTicket,
    })),
}))
