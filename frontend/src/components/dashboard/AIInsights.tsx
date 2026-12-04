import React from 'react';
import { Brain, TrendingUp, Clock, Users, AlertCircle } from 'lucide-react';
import { DashboardStats } from '../../services/api';

type Insight = { icon: any; color: string; title: string; desc: string; confidence: number };

const AIInsights: React.FC<{ stats: DashboardStats | null }> = ({ stats }) => {
  const insights: Insight[] = [];

  if (stats) {
    const topIntent = Object.entries(stats.intent_distribution || {}).sort((a, b) => b[1] - a[1])[0];
    if (topIntent) {
      insights.push({
        icon: TrendingUp, color: '#FF8A32',
        title: `Top intent: ${topIntent[0].replace(/_/g, ' ')}`,
        desc: `${topIntent[1]} message${topIntent[1] > 1 ? 's' : ''} classified with this intent.`,
        confidence: Math.round((stats.avg_confidence || 0)),
      });
    }
    if (stats.unread_messages > 0) {
      insights.push({
        icon: AlertCircle, color: '#EF4444',
        title: `${stats.unread_messages} unread message${stats.unread_messages > 1 ? 's' : ''}`,
        desc: 'New voice messages waiting for your review in the inbox.',
        confidence: 100,
      });
    }
    const totalTasks = stats.tasks_done + stats.tasks_pending;
    if (totalTasks > 0) {
      const pct = Math.round((stats.tasks_done / totalTasks) * 100);
      insights.push({
        icon: Users, color: '#A855F7',
        title: `${pct}% of tasks completed`,
        desc: `${stats.tasks_done} done, ${stats.tasks_pending} still pending.`,
        confidence: 100,
      });
    }
    insights.push({
      icon: Brain, color: '#10B981',
      title: `Avg AI confidence ${stats.avg_confidence}%`,
      desc: 'Based on intent detection confidence across analyzed messages.',
      confidence: stats.avg_confidence || 0,
    });
    const last7 = stats.messages_last_7_days || [];
    const busiest = last7.sort((a, b) => b.count - a.count)[0];
    if (busiest) {
      insights.push({
        icon: Clock, color: '#67E8F9',
        title: `Busiest day: ${busiest.date}`,
        desc: `${busiest.count} message${busiest.count > 1 ? 's' : ''} received — plan to check the inbox then.`,
        confidence: 100,
      });
    }
  }

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <Brain className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>AI Insights</h2>
        <span className="text-xs px-2 py-0.5 rounded-full font-medium ml-auto"
          style={{ background: 'rgba(16,185,129,0.15)', color: '#6EE7B7' }}>Live Data</span>
      </div>

      {insights.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: 'var(--color-cool-gray)' }}>
          Insights will appear once messages are processed.
        </p>
      ) : (
        <div className="space-y-4">
          {insights.map((insight, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-xl transition-all duration-200 hover:scale-[1.01]"
              style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${insight.color}20` }}>
                <insight.icon className="w-5 h-5" style={{ color: insight.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>{insight.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-cool-gray)' }}>{insight.desc}</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-16 h-1 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
                    <div className="h-full rounded-full" style={{ width: `${insight.confidence}%`, background: insight.color }} />
                  </div>
                  <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{insight.confidence}% confidence</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AIInsights;
