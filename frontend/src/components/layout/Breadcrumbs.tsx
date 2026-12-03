import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const breadcrumbNameMap: Record<string, string> = {
    app: 'Overview',
    inbox: 'Voice Inbox',
    recording: 'Recording Studio',
    intelligence: 'AI Intelligence',
    agents: 'Agent Command Center',
    tasks: 'Smart Tasks',
    responses: 'Response Studio',
    memory: 'Memory Graph',
    analytics: 'Analytics',
    retro: 'Retro Revival',
    settings: 'Settings',
  };

  if (pathnames.length === 0 || (pathnames.length === 1 && pathnames[0] === 'app')) {
    return null;
  }

  return (
    <nav className="flex items-center space-x-2 text-sm">
      <Link
        to="/app"
        className="flex items-center gap-1 transition-colors duration-200 hover:text-orange-400"
        style={{ color: 'var(--color-cool-gray)' }}
      >
        <Home className="w-4 h-4" />
      </Link>

      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const label = breadcrumbNameMap[value] || value.charAt(0).toUpperCase() + value.slice(1);

        return (
          <React.Fragment key={to}>
            <ChevronRight className="w-4 h-4" style={{ color: 'var(--color-cool-gray)' }} />
            {isLast ? (
              <span
                className="font-medium"
                style={{ color: 'var(--color-electric-orange)' }}
              >
                {label}
              </span>
            ) : (
              <Link
                to={to}
                className="transition-colors duration-200 hover:text-orange-400"
                style={{ color: 'var(--color-cool-gray)' }}
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
