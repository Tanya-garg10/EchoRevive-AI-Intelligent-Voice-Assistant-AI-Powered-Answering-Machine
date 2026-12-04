import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

const COLORS: Record<string, string> = {
  critical: '#EF4444', high: '#FF8A32', normal: '#3B82F6', low: '#6B7280',
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-4 py-3 rounded-xl text-sm"
        style={{ background: 'var(--color-deep-violet)', border: '1px solid var(--glass-border)' }}>
        <p className="font-semibold" style={{ color: payload[0].payload.color }}>{payload[0].name}</p>
        <p style={{ color: 'var(--color-warm-ivory)' }}>{payload[0].value} messages</p>
      </div>
    );
  }
  return null;
};

const PriorityDistribution: React.FC<{ distribution?: Record<string, number> }> = ({ distribution }) => {
  const data = Object.entries(distribution || {})
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: COLORS[name.toLowerCase()] || '#9CA3AF',
    }));
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <PieIcon className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Priority Distribution</h2>
      </div>

      {data.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: 'var(--color-cool-gray)' }}>No messages yet.</p>
      ) : (
        <div className="flex items-center gap-6">
          <div className="w-48 h-48 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                  paddingAngle={3} dataKey="value" stroke="none">
                  {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-1 space-y-3">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sm" style={{ color: 'var(--color-warm-ivory)' }}>{item.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
                      <div className="h-full rounded-full" style={{ width: `${(item.value / total) * 100}%`, background: item.color }} />
                    </div>
                    <span className="text-sm font-semibold w-8 text-right" style={{ color: item.color }}>{item.value}</span>
                  </div>
                </div>
              </div>
            ))}
            <div className="pt-2 mt-2 border-t" style={{ borderColor: 'var(--glass-border)' }}>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--color-cool-gray)' }}>Total</span>
                <span className="font-bold" style={{ color: 'var(--color-warm-ivory)' }}>{total}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriorityDistribution;
