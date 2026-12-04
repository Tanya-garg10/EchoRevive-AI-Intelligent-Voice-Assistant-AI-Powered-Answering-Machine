import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare, AlertCircle, Brain, CheckCircle, TrendingUp, Activity, Zap,
} from 'lucide-react';
import { api, DashboardStats, VoiceMessage, MessageTask } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import RetroAnsweringMachine from '../components/dashboard/RetroAnsweringMachine';
import RecentMessages from '../components/dashboard/RecentMessages';
import PriorityDistribution from '../components/dashboard/PriorityDistribution';
import AgentStatus from '../components/dashboard/AgentStatus';
import UpcomingTasks from '../components/dashboard/UpcomingTasks';
import AIInsights from '../components/dashboard/AIInsights';

const Overview: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [tasks, setTasks] = useState<MessageTask[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [s, m, t, ag] = await Promise.all([
        api.dashboardStats(),
        api.listMessages({ page_size: 6 }),
        api.listTasks({ page_size: 20 }),
        api.agentStatus(),
      ]);
      setStats(s);
      setMessages(m.messages);
      setTasks(t.tasks);
      setAgents(ag.agents);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleTask = async (task: MessageTask) => {
    const next = task.status === 'done' ? 'todo' : 'done';
    try {
      await api.updateTask(task.id, { status: next });
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: next } : t));
    } catch { /* ignore */ }
  };

  const statCards = stats ? [
    { icon: MessageSquare, label: 'Total Messages', value: String(stats.total_messages), sub: `${stats.unread_messages} unread`, color: 'var(--color-neon-violet)' },
    { icon: AlertCircle, label: 'Urgent Messages', value: String(stats.critical_priority + stats.high_priority), sub: `${stats.critical_priority} critical`, color: 'var(--color-error)' },
    { icon: Brain, label: 'AI Processed', value: String(stats.total_messages - stats.failed), sub: `${stats.avg_confidence}% confidence`, color: 'var(--color-electric-orange)' },
    { icon: CheckCircle, label: 'Pending Tasks', value: String(stats.tasks_pending), sub: `${stats.tasks_done} done`, color: 'var(--color-success)' },
  ] : [];

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
          </h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>
            Here's what's happening with your voice intelligence today
          </p>
        </div>

        <div className="flex items-center gap-3 px-6 py-3 rounded-xl"
          style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
          <Activity className="w-5 h-5 animate-pulse" style={{ color: stats?.failed ? 'var(--color-error)' : 'var(--color-success)' }} />
          <div>
            <div className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>
              {stats?.failed ? `${stats.failed} processing failed` : 'All Systems Active'}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>
              {agents.filter(a => a.status === 'online').length} AI agents online
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>
          {error} — is the backend running?
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading && !stats ? (
          [1, 2, 3, 4].map(i => <div key={i} className="card h-32 animate-pulse" style={{ background: 'var(--glass-bg)' }} />)
        ) : statCards.map((stat, index) => (
          <div key={index} className="card card-hover cursor-pointer">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}20` }}>
                <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
              </div>
              <TrendingUp className="w-4 h-4" style={{ color: 'var(--color-cool-gray)' }} />
            </div>
            <div className="text-3xl font-bold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>{stat.value}</div>
            <div className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>{stat.label}</div>
            <div className="text-xs mt-1" style={{ color: stat.color }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <RetroAnsweringMachine messages={messages} />
        </div>
        <div className="lg:col-span-2">
          <RecentMessages messages={messages} />
        </div>
      </div>

      {/* Secondary grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PriorityDistribution distribution={stats?.priority_distribution} />
        <AgentStatus agents={agents} />
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingTasks tasks={tasks} onToggle={toggleTask} />
        <AIInsights stats={stats} />
      </div>

      {/* Live activity feed */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <Zap className="w-5 h-5" style={{ color: 'var(--color-electric-orange)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Live Activity</h2>
        </div>
        <div className="space-y-3">
          {messages.slice(0, 5).map((m) => (
            <div key={m.id} className="flex items-center gap-3 p-3 rounded-lg"
              style={{ background: 'var(--glass-bg)' }}>
              <div className="w-2 h-2 rounded-full" style={{ background: m.processing_status === 'completed' ? 'var(--color-success)' : 'var(--color-electric-orange)' }} />
              <span className="text-sm flex-1" style={{ color: 'var(--color-warm-ivory)' }}>
                {m.processing_status === 'completed'
                  ? `AI processed message from ${m.sender_name || m.sender_phone || 'unknown sender'}`
                  : `Processing message from ${m.sender_name || m.sender_phone || 'unknown sender'}`}
              </span>
              <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>
                {m.created_at ? new Date(m.created_at).toLocaleString() : ''}
              </span>
            </div>
          ))}
          {messages.length === 0 && (
            <p className="text-sm text-center py-4" style={{ color: 'var(--color-cool-gray)' }}>Activity will appear as messages are processed.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Overview;
