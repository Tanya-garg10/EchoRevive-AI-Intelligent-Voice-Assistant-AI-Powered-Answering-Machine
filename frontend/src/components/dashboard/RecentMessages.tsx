import React from 'react';
import { Play, MessageSquare, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const DEMO_MESSAGES = [
  { id: '1', from: 'John Smith', company: 'Acme Corp', duration: '0:42', time: '2m ago', priority: 'HIGH', intent: 'Follow-up', unread: true, preview: 'Hey, just calling about the proposal...' },
  { id: '2', from: 'Sarah Johnson', company: 'TechVentures', duration: '1:15', time: '18m ago', priority: 'CRITICAL', intent: 'Urgent', unread: true, preview: 'This is urgent — we need a decision by...' },
  { id: '3', from: 'Mike Chen', company: 'Startup XYZ', duration: '0:33', time: '1h ago', priority: 'NORMAL', intent: 'Inquiry', unread: false, preview: 'Hi, I had a question about your pricing...' },
  { id: '4', from: 'Lisa Park', company: 'Design Co', duration: '2:01', time: '3h ago', priority: 'LOW', intent: 'Info', unread: false, preview: 'Just a quick update on the project...' },
  { id: '5', from: 'Tom Baker', company: 'Finance Inc', duration: '0:55', time: '5h ago', priority: 'HIGH', intent: 'Callback', unread: false, preview: 'Please call me back as soon as possible...' },
];

const priorityColors: Record<string, { bg: string; text: string }> = {
  CRITICAL: { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5' },
  HIGH: { bg: 'rgba(255,138,50,0.15)', text: 'var(--color-electric-orange)' },
  NORMAL: { bg: 'rgba(59,130,246,0.15)', text: '#93C5FD' },
  LOW: { bg: 'rgba(107,114,128,0.15)', text: '#9CA3AF' },
};

const RecentMessages: React.FC = () => {
  return (
    <div className="card h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-5 h-5" style={{ color: 'var(--color-electric-orange)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Recent Messages</h2>
        </div>
        <Link to="/app/inbox" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: 'var(--color-electric-orange)' }}>
          View all <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="space-y-3">
        {DEMO_MESSAGES.map((msg) => {
          const pc = priorityColors[msg.priority];
          return (
            <div
              key={msg.id}
              className="flex items-center gap-4 p-4 rounded-xl transition-all duration-200 cursor-pointer hover:border-opacity-50"
              style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                  style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
                  {msg.from.charAt(0)}
                </div>
                {msg.unread && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2"
                    style={{ background: 'var(--color-error)', borderColor: 'var(--color-midnight-plum)' }} />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-semibold text-sm" style={{ color: 'var(--color-warm-ivory)' }}>{msg.from}</span>
                  <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{msg.company}</span>
                </div>
                <p className="text-xs truncate" style={{ color: 'var(--color-cool-gray)' }}>{msg.preview}</p>
              </div>

              {/* Meta */}
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: pc.bg, color: pc.text }}>
                  {msg.priority}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{msg.duration}</span>
                  <button className="w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                    style={{ background: 'var(--color-electric-orange)' }}
                    aria-label="Play message">
                    <Play className="w-3 h-3 ml-0.5" style={{ color: 'var(--color-midnight-plum)' }} />
                  </button>
                </div>
                <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{msg.time}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentMessages;
