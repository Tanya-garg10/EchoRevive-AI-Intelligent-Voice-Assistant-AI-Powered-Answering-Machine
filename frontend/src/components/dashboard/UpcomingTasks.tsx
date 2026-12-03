import React from 'react';
import { CheckSquare, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const tasks = [
  { id: '1', title: 'Send proposal to John Smith', due: 'Today 5PM',  priority: 'HIGH',   source: 'Acme Corp call', done: false },
  { id: '2', title: 'Schedule demo with Sarah',    due: 'Tomorrow',   priority: 'NORMAL', source: 'TechVentures', done: false },
  { id: '3', title: 'Follow up on invoice',        due: 'Dec 5',      priority: 'HIGH',   source: 'Finance Inc',  done: false },
  { id: '4', title: 'Review contract draft',       due: 'Dec 6',      priority: 'NORMAL', source: 'Design Co',    done: true  },
];

const priorityColor: Record<string, string> = {
  CRITICAL: '#EF4444', HIGH: '#FF8A32', NORMAL: '#3B82F6', LOW: '#6B7280',
};

const UpcomingTasks: React.FC = () => {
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

      <div className="space-y-3">
        {tasks.map((task) => (
          <div key={task.id} className={`flex items-start gap-3 p-4 rounded-xl transition-all duration-200 ${task.done ? 'opacity-50' : ''}`}
            style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
            <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 cursor-pointer ${task.done ? '' : 'hover:border-green-400'}`}
              style={{ borderColor: task.done ? '#10B981' : 'var(--color-cool-gray)', background: task.done ? '#10B981' : 'transparent' }}>
              {task.done && <span className="text-xs text-white">✓</span>}
            </div>

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${task.done ? 'line-through' : ''}`}
                style={{ color: 'var(--color-warm-ivory)' }}>{task.title}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>From: {task.source}</p>
              <div className="flex items-center gap-2 mt-2">
                <Clock className="w-3 h-3" style={{ color: 'var(--color-cool-gray)' }} />
                <span className="text-xs" style={{ color: task.due.includes('Today') ? 'var(--color-electric-orange)' : 'var(--color-cool-gray)' }}>
                  {task.due}
                </span>
              </div>
            </div>

            <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
              style={{ background: priorityColor[task.priority] }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingTasks;
