import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function ProtectedRoute({ role, children }) {
  const { isAuthenticated, user, isInitializing } = useAuth()
  const location = useLocation()

  // Show loading or nothing while initializing authentication
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Normalize role comparison to handle case differences
  const userRole = user?.role?.toLowerCase()
  const normalizedRole = role?.toLowerCase()
  
  // Allow SuperAdmin to access Admin-only routes as well
  const isAllowed =
    !role ||
    userRole === normalizedRole ||
    (normalizedRole === 'admin' && userRole === 'superadmin')

  if (!isAllowed) {
    // Basic role guard: send to their dashboard
    const fallback = userRole === 'superadmin' ? '/superadmin/dashboard' : '/admin/dashboard'
    return <Navigate to={fallback} replace />
  }

  return children
}