import { useEffect, useCallback } from 'react'
import { useTicketStore } from '@/store/ticketStore'
import TicketList from '@/components/tickets/TicketList'
import api from '@/utils/api'

export default function DashboardPage() {
  const { setTickets, setLoading, setPagination, setAgents, filters, pagination } = useTicketStore()

  const fetchTickets = useCallback(async () => {
    setLoading(true)
    try {
      // SLA-breached is a dedicated server view
      if (filters.slaBreached) {
        const res = await api.get('/tickets/sla-breached')
        setTickets(res.data.tickets || [])
        setPagination({ total: res.data.count || 0, pages: 1 })
        return
      }

      const params = { page: pagination.page, limit: pagination.limit }
      if (filters.status) params.status = filters.status
      if (filters.priority) params.priority = filters.priority
      if (filters.department) params.department = filters.department
      if (filters.assignedTo) params.assignedTo = filters.assignedTo
      if (filters.tag) params.tag = filters.tag
      if (filters.search) params.search = filters.search
      if (filters.sort) params.sort = filters.sort
      if (filters.order) params.order = filters.order

      const res = await api.get('/tickets', { params })
      setTickets(res.data.tickets || res.data)
      if (res.data.total !== undefined) {
        setPagination({ total: res.data.total, pages: res.data.pages })
      }
    } catch (err) {
      console.error('Failed to fetch tickets:', err)
    } finally {
      setLoading(false)
    }
  }, [filters, pagination.page])

  const fetchAgents = useCallback(async () => {
    try {
      const res = await api.get('/users/agents')
      setAgents(res.data.agents)
    } catch {}
  }, [])

  useEffect(() => { fetchAgents() }, [fetchAgents])

  useEffect(() => {
    const debounce = setTimeout(fetchTickets, filters.search ? 300 : 0)
    return () => clearTimeout(debounce)
  }, [fetchTickets])

  return <TicketList />
}
