import React, { useState, useEffect, useCallback } from 'react';
import { CheckSquare, List, Columns, Plus, Clock, ArrowRight, Trash2, X } from 'lucide-react';
import api, { MessageTask } from '../services/api';

interface TaskItem {
  id: string;
  title: string;
  priority: string;
  due: string;
  source: string;
  status: string;
  contact: string;
}

const fmtDue = (iso?: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const toTaskItem = (t: MessageTask): TaskItem => ({
  id: t.id,
  title: t.title,
  priority: (t.priority || 'normal').toUpperCase(),
  due: fmtDue(t.due_date),
  source: t.task_type || 'voice message',
  status: t.status || 'todo',
  contact: t.contact_name || '—',
});

const priorityColor: Record<string, string> = { CRITICAL: '#EF4444', HIGH: '#FF8A32', NORMAL: '#3B82F6', LOW: '#6B7280' };

const SmartTasks: React.FC = () => {
  const [view, setView] = useState<'kanban'|'list'>('kanban');
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('normal');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listTasks({ page_size: 200 });
      setTasks(res.tasks.map(toTaskItem));
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cols = [
    { id: 'todo',        label: 'To Do',       color: '#6B7280' },
    { id: 'in_progress', label: 'In Progress', color: '#FF8A32' },
    { id: 'done',        label: 'Done',        color: '#10B981' },
  ];

  const toggle = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const next = task.status === 'done' ? 'todo' : 'done';
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: next } : t));
    try {
      await api.updateTask(id, { status: next });
    } catch {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: task.status } : t));
    }
  };

  const remove = async (id: string) => {
    const prev = tasks;
    setTasks(t => t.filter(x => x.id !== id));
    try {
      await api.deleteTask(id);
    } catch {
      setTasks(prev);
    }
  };

  const addTask = async () => {
    if (!newTitle.trim()) return;
    setAdding(true);
    setAddError(null);
    try {
      const created = await api.createTask({ title: newTitle.trim(), priority: newPriority });
      setTasks(prev => [toTaskItem(created), ...prev]);
      setNewTitle('');
      setNewPriority('normal');
      setShowAdd(false);
    } catch (e: any) {
      setAddError(e.message || 'Failed to create task');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Smart Tasks</h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>AI-extracted tasks from voice messages</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex p-1 rounded-xl" style={{ background: 'var(--glass-dark-bg)', border: '1px solid var(--glass-border)' }}>
            <button onClick={() => setView('kanban')} className="p-2 rounded-lg transition-all duration-200"
              style={view === 'kanban' ? { background: 'var(--gradient-accent)' } : { color: 'var(--color-cool-gray)' }}>
              <Columns className="w-4 h-4" style={view === 'kanban' ? { color: 'var(--color-midnight-plum)' } : {}} />
            </button>
            <button onClick={() => setView('list')} className="p-2 rounded-lg transition-all duration-200"
              style={view === 'list' ? { background: 'var(--gradient-accent)' } : { color: 'var(--color-cool-gray)' }}>
              <List className="w-4 h-4" style={view === 'list' ? { color: 'var(--color-midnight-plum)' } : {}} />
            </button>
          </div>
          <button onClick={() => setShowAdd(s => !s)} className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm"
            style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>New Task</h3>
            <button onClick={() => setShowAdd(false)} style={{ color: 'var(--color-cool-gray)' }}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input value={newTitle} onChange={e => setNewTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTask()}
              placeholder="Task title…" className="input flex-1 min-w-[200px]" />
            <select value={newPriority} onChange={e => setNewPriority(e.target.value)} className="input w-36">
              {['low', 'normal', 'high', 'critical'].map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
            </select>
            <button onClick={addTask} disabled={adding || !newTitle.trim()}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-50"
              style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
              {adding ? 'Adding…' : 'Create'}
            </button>
          </div>
          {addError && <p className="text-xs mt-2" style={{ color: '#FCA5A5' }}>{addError}</p>}
        </div>
      )}

      {loading && (
        <div className="card p-8 text-center text-sm" style={{ color: 'var(--color-cool-gray)' }}>Loading tasks…</div>
      )}
      {!loading && tasks.length === 0 && (
        <div className="card p-8 text-center">
          <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>No tasks yet — upload a voice message and the AI will extract action items.</p>
        </div>
      )}

      {!loading && view === 'kanban' && (
        <div className="grid grid-cols-3 gap-6">
          {cols.map(col => {
            const colTasks = tasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className="card">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full" style={{ background: col.color }} />
                  <h3 className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>{col.label}</h3>
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: 'var(--glass-bg)', color: 'var(--color-cool-gray)' }}>{colTasks.length}</span>
                </div>
                <div className="space-y-3">
                  {colTasks.map(task => (
                    <div key={task.id} className="group p-3 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                      style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                      <div className="flex items-start gap-2">
                        <button onClick={() => toggle(task.id)} className="mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center"
                          style={{ borderColor: task.status === 'done' ? '#10B981' : 'var(--color-cool-gray)', background: task.status === 'done' ? '#10B981' : 'transparent' }}>
                          {task.status === 'done' && <span className="text-white text-xs">✓</span>}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-2">
                            <p className={`text-sm font-medium flex-1 ${task.status === 'done' ? 'line-through opacity-50' : ''}`}
                              style={{ color: 'var(--color-warm-ivory)' }}>{task.title}</p>
                            <button onClick={() => remove(task.id)} className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-500/20 transition-all"
                              style={{ color: 'var(--color-cool-gray)' }} title="Delete task">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>{task.contact}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: priorityColor[task.priority] }} />
                            <Clock className="w-3 h-3" style={{ color: 'var(--color-cool-gray)' }} />
                            <span className="text-xs" style={{ color: task.due.includes('Now') || task.due.includes('Today') ? 'var(--color-electric-orange)' : 'var(--color-cool-gray)' }}>{task.due}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <div className="text-center py-6 text-sm" style={{ color: 'var(--color-cool-gray)' }}>No tasks</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && view === 'list' && (
        <div className="card">
          <div className="space-y-2">
            {tasks.map(task => (
              <div key={task.id} className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-200 ${task.status === 'done' ? 'opacity-50' : 'hover:bg-opacity-50'}`}
                style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                <button onClick={() => toggle(task.id)} className="w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center"
                  style={{ borderColor: task.status === 'done' ? '#10B981' : 'var(--color-cool-gray)', background: task.status === 'done' ? '#10B981' : 'transparent' }}>
                  {task.status === 'done' && <span className="text-white text-xs">✓</span>}
                </button>
                <div className="flex-1">
                  <p className={`font-medium ${task.status === 'done' ? 'line-through' : ''}`} style={{ color: 'var(--color-warm-ivory)' }}>{task.title}</p>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--color-cool-gray)' }}>From: {task.source} · {task.contact}</p>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${priorityColor[task.priority]}20`, color: priorityColor[task.priority] }}>{task.priority}</span>
                <div className="flex items-center gap-1 text-sm" style={{ color: task.due.includes('Now') || task.due.includes('Today') ? 'var(--color-electric-orange)' : 'var(--color-cool-gray)' }}>
                  <Clock className="w-3.5 h-3.5" />{task.due}
                </div>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--color-cool-gray)' }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartTasks;
