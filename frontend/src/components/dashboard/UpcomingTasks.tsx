import React from 'react';
import { CheckSquare, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MessageTask } from '../../services/api';

const priorityColor: Record<string, string> = {
  critical: '#EF4444', high: '#FF8A32', normal: '#3B82F6', low: '#6B7280',
};

const fmtDue = (iso?: string | null) => {
  if (!iso) return 'No due date';
  const d = new Date(iso);
  const today = new Date();
  const diff = Math.round((d.getTime() - today.setHours(0,0,0,0)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return d.toLocaleDateString();
};

const UpcomingTasks: React.FC<{ tasks: MessageTask[]; onToggle?: (t: MessageTask) => void }> = ({ tasks, onToggle }) => {
  const shown = tasks.slice(0, 6);
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <CheckSquare className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Upcoming Tasks</h2>
        </div>
        <Link to="/app/tasks" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: 'var(--color-electric-orange)' }}>
          View all <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm py-6 text-center" style={{ color: 'var(--color-cool-gray)' }}>No tasks yet — AI extracts them from voice messages.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((task) => {
            const done = task.status === 'done';
            const pri = (task.priority || 'normal').toUpperCase();
            return (
              <div key={task.id} className={`flex items-start gap-3 p-4 rounded-xl transition-all duration-200 ${done ? 'opacity-50' : ''}`}
                style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                <button onClick={() => onToggle?.(task)}
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 ${done ? '' : 'hover:border-green-400'}`}
                  style={{ borderColor: done ? '#10B981' : 'var(--color-cool-gray)', background: done ? '#10B981' : 'transparent' }}>
                  {done && <span className="text-xs text-white">✓</span>}
                </button>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${done ? 'line-through' : ''}`}
                    style={{ color: 'var(--color-warm-ivory)' }}>{task.title}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>
                    From: {task.contact_name || task.extraction_source || 'Voice message'}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="w-3 h-3" style={{ color: 'var(--color-cool-gray)' }} />
                    <span className="text-xs" style={{ color: task.due_date ? 'var(--color-electric-orange)' : 'var(--color-cool-gray)' }}>
                      {fmtDue(task.due_date)}
                    </span>
                  </div>
                </div>

                <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                  style={{ background: priorityColor[(task.priority || 'normal').toLowerCase()] }} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UpcomingTasks;
