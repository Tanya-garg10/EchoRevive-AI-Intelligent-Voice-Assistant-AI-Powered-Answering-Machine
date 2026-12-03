import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Phone, Loader } from 'lucide-react'

interface ProtectedRouteProps {
  children: React.ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isDemoMode, user } = useAuth()
  const location = useLocation()

  // Show loading state while checking authentication
  if (user === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-slate to-midnight-purple flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-4 rounded-full glass-effect mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-accent flex items-center justify-center">
              <Phone className="w-8 h-8 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <Loader className="w-5 h-5 text-subtle-cyan animate-spin" />
            <span className="text-soft-cream/60">Loading EchoRevive...</span>
          </div>
        </div>
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Demo mode notification
  if (isDemoMode) {
    return (
      <div className="relative">
        {/* Demo mode banner */}
        <div className="bg-gradient-to-r from-halloween-orange/20 to-electric-violet/20 border-b border-halloween-orange/30">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-full bg-gradient-accent flex items-center justify-center">
                  <Phone className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm font-medium">Demo Mode Active</span>
                <span className="text-xs text-soft-cream/60">
                  • All data is temporary and will be lost when you exit
                </span>
              </div>
              <button
                onClick={() => window.location.href = '/login'}
                className="text-xs text-subtle-cyan hover:text-electric-violet transition-colors"
              >
                Create Account to Save →
              </button>
            </div>
          </div>
        </div>
        {children}
      </div>
    )
  }

  // Render protected content
  return <>{children}</>
}

export default ProtectedRoute