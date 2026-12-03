import React from 'react';
import { Brain, TrendingUp, Clock, Users } from 'lucide-react';

const insights = [
  {
    icon: TrendingUp,
    color: '#FF8A32',
    title: 'Response Rate Up 23%',
    desc: 'AI-generated replies accepted 23% more this week than last.',
    confidence: 94,
  },
  {
    icon: Clock,
    color: '#67E8F9',
    title: 'Peak Hours: 10AM–12PM',
    desc: 'Most messages arrive on weekday mornings. Consider prioritizing then.',
    confidence: 87,
  },
  {
    icon: Users,
    color: '#A855F7',
    title: 'Top Topic: Proposals',
    desc: '"Proposal" and "pricing" appear in 38% of messages this month.',
    confidence: 91,
  },
  {
    icon: Brain,
    color: '#10B981',
    title: 'Accuracy Improving',
    desc: 'Intent detection accuracy up to 96.1%, best since launch.',
    confidence: 99,
  },
];

const AIInsights: React.FC = () => {
  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <Brain className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>AI Insights</h2>
        <span className="text-xs px-2 py-0.5 rounded-full font-medium ml-auto"
          style={{ background: 'rgba(168,85,247,0.15)', color: '#C084FC' }}>Demo Data</span>
      </div>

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
    </div>
  );
};

export default AIInsights;
