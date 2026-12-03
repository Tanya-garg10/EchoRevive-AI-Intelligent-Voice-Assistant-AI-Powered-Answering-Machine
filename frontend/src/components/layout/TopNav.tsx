import React, { useState } from 'react';
import { Search, Bell, User, LogOut, Settings as SettingsIcon } from 'lucide-react';

const TopNav: React.FC = () => {
  const [searchFocus, setSearchFocus] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notifications = [
    { id: 1, type: 'critical', message: 'Urgent message from John Smith', time: '2m ago' },
    { id: 2, type: 'info', message: 'AI processing completed for 3 messages', time: '15m ago' },
    { id: 3, type: 'task', message: '2 tasks due today', time: '1h ago' },
  ];

  return (
    <header
      className="h-16 glass-dark border-b flex items-center justify-between px-6"
      style={{ borderColor: 'var(--glass-border)', zIndex: 'var(--z-sticky)' }}
    >
      {/* Global Search */}
      <div className="flex-1 max-w-xl">
        <div
          className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-200 ${
            searchFocus ? 'ring-2' : ''
          }`}
          style={{
            background: 'var(--color-midnight-plum)',
            ...(searchFocus && {
              borderColor: 'var(--color-electric-orange)',
              boxShadow: '0 0 0 3px rgba(255, 138, 50, 0.1)',
            }),
          }}
        >
          <Search className="w-5 h-5" style={{ color: 'var(--color-cool-gray)' }} />
          <input
            type="text"
            placeholder="Search messages, tasks, contacts..."
            className="flex-1 bg-transparent border-none outline-none text-sm"
            style={{ color: 'var(--color-warm-ivory)' }}
            onFocus={() => setSearchFocus(true)}
            onBlur={() => setSearchFocus(false)}
          />
          <kbd
            className="px-2 py-1 rounded text-xs font-mono"
            style={{
              background: 'var(--glass-bg)',
              color: 'var(--color-cool-gray)',
            }}
          >
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4 ml-6">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-opacity-50 transition-all duration-200"
            style={{ color: 'var(--color-warm-ivory)' }}
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span
                className="absolute top-1 right-1 w-2 h-2 rounded-full"
                style={{ background: 'var(--color-error)' }}
              />
            )}
          </button>

          {/* Notifications dropdown */}
          {showNotifications && (
            <div
              className="absolute right-0 mt-2 w-80 rounded-xl overflow-hidden"
              style={{
                background: 'var(--glass-dark-bg)',
                backdropFilter: 'var(--glass-blur)',
                border: '1px solid var(--glass-dark-border)',
                boxShadow: 'var(--shadow-2xl)',
                zIndex: 'var(--z-dropdown)',
              }}
            >
              <div className="p-4 border-b" style={{ borderColor: 'var(--glass-border)' }}>
                <h3 className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>
                  Notifications
                </h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="p-4 border-b hover:bg-opacity-50 cursor-pointer transition-all duration-200"
                    style={{ borderColor: 'var(--glass-border)' }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-2 h-2 rounded-full mt-2 ${
                          notif.type === 'critical' ? 'animate-pulse' : ''
                        }`}
                        style={{
                          background:
                            notif.type === 'critical'
                              ? 'var(--color-error)'
                              : notif.type === 'task'
                              ? 'var(--color-electric-orange)'
                              : 'var(--color-info)',
                        }}
                      />
                      <div className="flex-1">
                        <p className="text-sm" style={{ color: 'var(--color-warm-ivory)' }}>
                          {notif.message}
                        </p>
                        <p className="text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>
                          {notif.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 text-center border-t" style={{ borderColor: 'var(--glass-border)' }}>
                <button
                  className="text-sm font-medium hover:underline"
                  style={{ color: 'var(--color-electric-orange)' }}
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-opacity-50 transition-all duration-200"
            style={{ color: 'var(--color-warm-ivory)' }}
            aria-label="User menu"
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{
                background: 'var(--gradient-accent)',
              }}
            >
              <User className="w-4 h-4" style={{ color: 'var(--color-midnight-plum)' }} />
            </div>
          </button>

          {/* User dropdown */}
          {showUserMenu && (
            <div
              className="absolute right-0 mt-2 w-56 rounded-xl overflow-hidden"
              style={{
                background: 'var(--glass-dark-bg)',
                backdropFilter: 'var(--glass-blur)',
                border: '1px solid var(--glass-dark-border)',
                boxShadow: 'var(--shadow-2xl)',
                zIndex: 'var(--z-dropdown)',
              }}
            >
              <div className="p-4 border-b" style={{ borderColor: 'var(--glass-border)' }}>
                <div className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>
                  Demo User
                </div>
                <div className="text-sm mt-1" style={{ color: 'var(--color-cool-gray)' }}>
                  demo@echorevive.ai
                </div>
              </div>
              <div className="p-2">
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-opacity-50 transition-all duration-200 text-left">
                  <SettingsIcon className="w-4 h-4" style={{ color: 'var(--color-cool-gray)' }} />
                  <span className="text-sm" style={{ color: 'var(--color-warm-ivory)' }}>
                    Settings
                  </span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-opacity-50 transition-all duration-200 text-left">
                  <LogOut className="w-4 h-4" style={{ color: 'var(--color-cool-gray)' }} />
                  <span className="text-sm" style={{ color: 'var(--color-warm-ivory)' }}>
                    Sign out
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
