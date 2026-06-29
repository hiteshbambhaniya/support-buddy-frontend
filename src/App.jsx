import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import AppLayout from '@/components/layout/AppLayout'
import ClientLayout from '@/components/layout/ClientLayout'
import PageSkeleton from '@/components/layout/PageSkeleton'

// Lazy-loaded pages
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const SubmitTicketPage = lazy(() => import('@/pages/SubmitTicketPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const TicketDetailPage = lazy(() => import('@/pages/TicketDetailPage'))
const MailboxPage = lazy(() => import('@/pages/MailboxPage'))
const AdminPage = lazy(() => import('@/pages/AdminPage'))
const ClientPortalPage = lazy(() => import('@/pages/ClientPortalPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/submit" element={<SubmitTicketPage />} />

          {/* Protected routes — support + admin */}
          <Route element={<ProtectedRoute roles={['support', 'admin']} />}>
            <Route
              path="/"
              element={
                <AppLayout>
                  <DashboardPage />
                </AppLayout>
              }
            />
            <Route
              path="/tickets/:id"
              element={
                <AppLayout>
                  <TicketDetailPage />
                </AppLayout>
              }
            />
            <Route
              path="/mailbox"
              element={
                <AppLayout>
                  <MailboxPage />
                </AppLayout>
              }
            />
          </Route>

          {/* Admin only */}
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route
              path="/admin"
              element={
                <AppLayout>
                  <AdminPage />
                </AppLayout>
              }
            />
          </Route>

          {/* Client portal — separate layout */}
          <Route element={<ProtectedRoute roles={['client']} />}>
            <Route
              path="/my-tickets"
              element={
                <ClientLayout>
                  <ClientPortalPage />
                </ClientLayout>
              }
            />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
