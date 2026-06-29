import { create } from 'zustand'

export const useMailboxStore = create((set, get) => ({
  emails: [],
  isLoading: false,
  isSyncing: false,
  filters: { tag: '', search: '' },
  pagination: { page: 1, total: 0, limit: 50, pages: 1 },

  setEmails: (emails) => set({ emails }),
  setLoading: (isLoading) => set({ isLoading }),
  setSyncing: (isSyncing) => set({ isSyncing }),
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 }
  })),
  setPagination: (pagination) => set((state) => ({
    pagination: { ...state.pagination, ...pagination }
  })),

  updateEmailTags: (id, tags) => set((state) => ({
    emails: state.emails.map((e) => (e._id === id ? { ...e, tags } : e))
  })),
}))
