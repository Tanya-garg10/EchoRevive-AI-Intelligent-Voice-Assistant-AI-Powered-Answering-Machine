import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Loader2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api, DashboardStats } from '../services/api';

const tooltipStyle = { background: '#1a0f2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#FFF7EC' };
const PRIORITY_COLORS: Record<string, string> = { critical: '#EF4444', high: '#FF8A32', normal: '#3B82F6', low: '#6B7280' };
const SENTIMENT_COLORS = ['#A855F7', '#67E8F9', '#10B981', '#FB7185', '#FBBF24', '#9CA3AF'];

const Analytics: React.FC = () => {
  const [range, setRange] = useState('30d');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [s, a] = await Promise.all([api.dashboardStats(), api.analytics()]);
        setStats(s);
        setAnalytics(a);
      } catch (e: any) {
        setError(e.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const activity = (analytics?.messages_last_30_days || stats?.messages_last_7_days || []).map((d: any) => ({
    day: d.date.slice(5), // MM-DD
    messages: d.count,
  }));

  const intents = Object.entries(stats?.intent_distribution || {}).map(([name, value]) => ({ name, value }));

  const priorities = Object.entries(stats?.priority_distribution || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: PRIORITY_COLORS[name] || '#9CA3AF',
  }));

  const sentiments = Object.entries((analytics?.sentiment_distribution || {}) as Record<string, number>).map(([name, value], i) => ({
    name, value: Number(value), color: SENTIMENT_COLORS[i % SENTIMENT_COLORS.length],
  }));

  const taskDone = analytics?.task_done ?? stats?.tasks_done ?? 0;
  const taskTotal = analytics?.task_total ?? ((stats?.tasks_done ?? 0) + (stats?.tasks_pending ?? 0));
  const completionRate = analytics?.task_completion_rate ?? (taskTotal ? Math.round((taskDone / taskTotal) * 100) : 0);

  const summaryCards: { label: string; value: string; sub?: string }[] = [
    { label: 'Total Messages', value: String(stats?.total_messages ?? 0) },
    { label: 'AI Processed', value: String(analytics?.processed_messages ?? 0), sub: `${analytics?.processing_success_rate ?? 0}% success` },
    { label: 'Tasks Created', value: String(taskTotal) },
    { label: 'Avg Audio Length', value: analytics ? `${Math.round(analytics.avg_audio_duration_seconds)}s` : '—' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Analytics</h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>Voice intelligence insights and performance metrics</p>
        </div>
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--glass-dark-bg)', border: '1px solid var(--glass-border)' }}>
          {['7d','30d','90d'].map(r => (
            <button key={r} onClick={() => setRange(r)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
              style={range === r ? { background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' } : { color: 'var(--color-cool-gray)' }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>
          {error} — is the backend running?
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20" style={{ color: 'var(--color-cool-gray)' }}>
          <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading analytics…
        </div>
      ) : (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {summaryCards.map((s, i) => (
              <div key={i} className="card">
                <div className="text-2xl font-bold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>{s.value}</div>
                <div className="text-sm mb-1" style={{ color: 'var(--color-cool-gray)' }}>{s.label}</div>
                {'sub' in s && s.sub && (
                  <div className="text-xs font-semibold px-2 py-0.5 rounded-full inline-block" style={{ background: 'rgba(16,185,129,0.15)', color: '#6EE7B7' }}>{s.sub}</div>
                )}
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Activity line */}
            <div className="card">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5" style={{ color: 'var(--color-electric-orange)' }} />
                <h3 className="font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Message Activity (30 days)</h3>
              </div>
              {activity.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--color-cool-gray)' }}>No messages yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={activity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 11 }} />
                    <YAxis stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 12 }} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="messages" stroke="#FF8A32" strokeWidth={2} dot={{ fill: '#FF8A32', r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Intent bar */}
            <div className="card">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
                <h3 className="font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Intent Distribution</h3>
              </div>
              {intents.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--color-cool-gray)' }}>No intents detected yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={intents} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis type="number" stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 12 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 11 }} width={90} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="value" fill="#A855F7" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Priority pie */}
            <div className="card">
              <h3 className="font-bold mb-6" style={{ color: 'var(--color-warm-ivory)' }}>Priority Breakdown</h3>
              {priorities.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--color-cool-gray)' }}>No messages yet</div>
              ) : (
                <div className="flex items-center gap-6">
                  <ResponsiveContainer width={160} height={160}>
                    <PieChart>
                      <Pie data={priorities} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value" stroke="none">
                        {priorities.map((p, i) => <Cell key={i} fill={p.color} />)}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 flex-1">
                    {priorities.map(p => (
                      <div key={p.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
                          <span style={{ color: 'var(--color-warm-ivory)' }}>{p.name}</span>
                        </div>
                        <span className="font-semibold" style={{ color: p.color }}>{p.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Task completion + sentiment */}
            <div className="space-y-6">
              <div className="card">
                <h3 className="font-bold mb-4" style={{ color: 'var(--color-warm-ivory)' }}>Task Completion Rate</h3>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-32 h-32">
                    <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1a0f2e" strokeWidth="2.5" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#10B981" strokeWidth="2.5"
                        strokeDasharray={`${completionRate} 100`} strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold" style={{ color: '#10B981' }}>{completionRate}%</span>
                      <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>completed</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center text-sm">
                  <div><div className="font-bold text-lg" style={{ color: '#10B981' }}>{taskDone}</div><div style={{ color: 'var(--color-cool-gray)' }}>Done</div></div>
                  <div><div className="font-bold text-lg" style={{ color: '#FF8A32' }}>{(stats?.tasks_pending ?? 0)}</div><div style={{ color: 'var(--color-cool-gray)' }}>Active</div></div>
                  <div><div className="font-bold text-lg" style={{ color: '#6B7280' }}>{Math.max(0, taskTotal - taskDone - (stats?.tasks_pending ?? 0))}</div><div style={{ color: 'var(--color-cool-gray)' }}>Other</div></div>
                </div>
              </div>

              {sentiments.length > 0 && (
                <div className="card">
                  <h3 className="font-bold mb-4" style={{ color: 'var(--color-warm-ivory)' }}>Sentiment Distribution</h3>
                  <div className="space-y-2">
                    {sentiments.map(s => (
                      <div key={s.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                          <span className="capitalize" style={{ color: 'var(--color-warm-ivory)' }}>{s.name}</span>
                        </div>
                        <span className="font-semibold" style={{ color: s.color }}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
