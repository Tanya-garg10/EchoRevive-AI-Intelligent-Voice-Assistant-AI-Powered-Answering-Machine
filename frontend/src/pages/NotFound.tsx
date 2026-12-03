import React from 'react'
import { Link } from 'react-router-dom'
import { Phone, Home, Search } from 'lucide-react'

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-slate to-midnight-purple flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Retro telephone icon */}
        <div className="inline-flex items-center justify-center p-6 rounded-full glass-effect mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-accent flex items-center justify-center animate-pulse">
              <Phone className="w-12 h-12 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-error-red flex items-center justify-center">
              <Search className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Error message */}
        <h1 className="text-5xl font-bold mb-4 text-gradient-primary">404</h1>
        <h2 className="text-2xl font-bold mb-4 text-gradient-accent">Message Not Found</h2>
        
        <p className="text-soft-cream/70 mb-8">
          Looks like this voicemail got lost in transmission. The page you're looking for 
          doesn't exist or has been moved.
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/app"
            className="btn-primary flex items-center justify-center space-x-2 py-3"
          >
            <Home className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </Link>
          
          <Link
            to="/"
            className="btn-secondary flex items-center justify-center space-x-2 py-3"
          >
            <Phone className="w-5 h-5" />
            <span>Go to Homepage</span>
          </Link>
        </div>

        {/* Help text */}
        <div className="mt-8 p-4 rounded-lg bg-white/5">
          <p className="text-sm text-soft-cream/60">
            If you believe this is an error, please check the URL or contact support.
            Our AI agents are standing by to help locate your missing content.
          </p>
        </div>
      </div>
    </div>
  )
}

export default NotFound