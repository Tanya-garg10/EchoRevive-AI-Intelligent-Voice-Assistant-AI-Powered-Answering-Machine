import React, { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Inbox, 
  Mic, 
  CheckSquare, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Bell,
  User,
  Phone,
  Moon,
  Sun
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'

const Layout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const location = useLocation()
  const { user, logout, isDemoMode } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const navigation = [
    { name: 'Dashboard', href: '/app', icon: LayoutDashboard },
    { name: 'Voicemail Inbox', href: '/app/messages', icon: Inbox },
    { name: 'Recording Studio', href: '/app/recording', icon: Mic },
    { name: 'Task Center', href: '/app/tasks', icon: CheckSquare },
    { name: 'Conversation Memory', href: '/app/conversations', icon: MessageSquare },
    { name: 'Settings', href: '/app/settings', icon: Settings },
  ]

  const isActive = (path: string) => {
    if (path === '/app') {
      return location.pathname === '/app'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-slate to-midnight-purple">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="btn-icon"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        bg-gradient-to-b from-midnight-purple/90 to-dark-slate/90 backdrop-blur-glass
        border-r border-white/10
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-accent flex items-center justify-center">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-xl font-bold text-gradient-primary">EchoRevive</div>
                <div className="text-xs text-soft-cream/60">AI-Powered Voicemail</div>
              </div>
            </div>
          </div>

          {/* User info */}
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{user?.name}</div>
                <div className="text-xs text-soft-cream/60 truncate">{user?.email}</div>
                {isDemoMode && (
                  <div className="inline-flex items-center px-2 py-0.5 mt-1 text-xs rounded-full bg-halloween-orange/20 text-halloween-orange">
                    Demo Mode
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                    ${active 
                      ? 'bg-gradient-primary text-white shadow-lg' 
                      : 'text-soft-cream/70 hover:text-white hover:bg-white/10'
                    }
                  `}
                  onClick={() => window.innerWidth < 1024 && setIsSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                  {active && (
                    <div className="ml-auto w-2 h-2 rounded-full bg-subtle-cyan animate-pulse" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Bottom actions */}
          <div className="p-4 border-t border-white/10 space-y-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="flex items-center justify-between w-full px-4 py-3 rounded-lg text-soft-cream/70 hover:text-white hover:bg-white/10 transition-all duration-200"
            >
              <div className="flex items-center space-x-3">
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
                <span className="font-medium">Theme</span>
              </div>
              <div className="text-xs text-soft-cream/60">
                {theme === 'dark' ? 'Dark' : 'Light'}
              </div>
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-soft-cream/70 hover:text-error-red hover:bg-error-red/10 transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className={`
        lg:pl-64 transition-all duration-300
        ${isSidebarOpen ? 'lg:ml-0' : 'lg:ml-0'}
      `}>
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-gradient-to-r from-midnight-purple/90 to-dark-slate/90 backdrop-blur-glass border-b border-white/10">
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <h1 className="text-2xl font-bold text-gradient-primary">
                {navigation.find(nav => isActive(nav.href))?.name || 'Dashboard'}
              </h1>
              <p className="text-sm text-soft-cream/60">
                {isDemoMode 
                  ? 'Demo Mode - All data is temporary' 
                  : 'AI-powered voicemail intelligence'
                }
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Notifications */}
              <button className="btn-icon relative">
                <Bell className="w-5 h-5" />
                <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-error-red animate-pulse" />
              </button>
              
              {/* Quick actions */}
              <div className="hidden md:flex items-center space-x-2">
                <button className="btn-secondary text-sm px-4 py-2">
                  <Mic className="w-4 h-4 mr-2" />
                  New Recording
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="p-6">
          <Outlet />
        </div>
      </main>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  )
}

export default Layout