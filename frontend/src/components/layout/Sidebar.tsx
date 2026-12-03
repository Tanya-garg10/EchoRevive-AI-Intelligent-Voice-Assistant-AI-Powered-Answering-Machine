import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  Mic,
  Brain,
  Network,
  CheckSquare,
  MessageSquare,
  GitBranch,
  BarChart3,
  Settings,
  ChevronLeft,
  Radio,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const navItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/app' },
    { icon: Inbox, label: 'Voice Inbox', path: '/app/inbox' },
    { icon: Mic, label: 'Recording Studio', path: '/app/recording' },
    { icon: Brain, label: 'AI Intelligence', path: '/app/intelligence' },
    { icon: Network, label: 'Agent Command Center', path: '/app/agents' },
    { icon: CheckSquare, label: 'Smart Tasks', path: '/app/tasks' },
    { icon: MessageSquare, label: 'Response Studio', path: '/app/responses' },
    { icon: GitBranch, label: 'Memory Graph', path: '/app/memory' },
    { icon: BarChart3, label: 'Analytics', path: '/app/analytics' },
    { icon: Radio, label: 'Retro Revival', path: '/app/retro' },
    { icon: Settings, label: 'Settings', path: '/app/settings' },
  ];

  return (
    <aside
      className={`glass-dark border-r border-opacity-20 transition-all duration-300 relative ${
        collapsed ? 'w-20' : 'w-64'
      }`}
      style={{ borderColor: 'var(--glass-border)' }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-opacity-20" style={{ borderColor: 'var(--glass-border)' }}>
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎙️</span>
            <span className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>
              EchoRevive
            </span>
          </div>
        )}
        {collapsed && <span className="text-2xl mx-auto">🎙️</span>}
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200"
        style={{
          background: 'var(--gradient-accent)',
          boxShadow: 'var(--shadow-md)',
        }}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <ChevronLeft
          className={`w-4 h-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
          style={{ color: 'var(--color-midnight-plum)' }}
        />
      </button>

      {/* Navigation */}
      <nav className="p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/app'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'text-white'
                  : 'hover:bg-opacity-50'
              }`
            }
            style={({ isActive }) =>
              isActive
                ? {
                    background: 'var(--gradient-accent)',
                    color: 'var(--color-midnight-plum)',
                    boxShadow: 'var(--shadow-glow-orange)',
                  }
                : { color: 'var(--color-warm-ivory)' }
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 ${isActive ? '' : 'group-hover:text-orange-400'}`} />
                {!collapsed && (
                  <span className="font-medium text-sm">{item.label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      {!collapsed && (
        <div className="absolute bottom-6 left-4 right-4">
          <div
            className="p-4 rounded-xl"
            style={{
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: 'var(--color-success)' }}
              ></div>
              <span className="text-xs font-medium" style={{ color: 'var(--color-warm-ivory)' }}>
                All Systems Active
              </span>
            </div>
            <div className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>
              6 agents online
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
