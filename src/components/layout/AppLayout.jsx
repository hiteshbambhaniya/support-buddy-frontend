import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'
import TicketTabBar from '@/components/layout/TicketTabBar'

export default function AppLayout({ children }) {
  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <Navbar />
      <TicketTabBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
