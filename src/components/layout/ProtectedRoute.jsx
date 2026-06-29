import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function ProtectedRoute({ roles }) {
  const { user, token, isAuthenticated, logout } = useAuthStore()

  if (!token || !isAuthenticated()) {
    if (token) logout() // Clear stale/expired token
    return <Navigate to="/login" replace />
  }

  if (roles && user && !roles.includes(user.role)) {
    if (user.role === 'client') return <Navigate to="/my-tickets" replace />
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
