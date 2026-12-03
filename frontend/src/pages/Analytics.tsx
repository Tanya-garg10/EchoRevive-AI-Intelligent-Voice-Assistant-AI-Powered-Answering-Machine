import React, { useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const activity = [
  { day: 'Mon', messages: 12 }, { day: 'Tue', messages: 19 }, { day: 'Wed', messages: 8 },
  { day: 'Thu', messages: 24 }, { day: 'Fri', messages: 31 }, { day: 'Sat', messages: 6 }, { day: 'Sun', messages: 4 },
];
const intents = [
  { name: 'Follow-up', value: 68 }, { name: 'Inquiry', value: 45 }, { name: 'Callback', value: 38 },
  { name: 'Urgent', value: 22 }, { name: 'Info', value: 31 }, { name: 'Appointment', value: 18 },
];
const priorities = [
  { name: 'Critical', value: 8,  color: '#EF4444' },
  { name: 'High',     value: 34, color: '#FF8A32' },
  { name: 'Normal',   value: 112, color: '#3B82F6' },
  { name: 'Low',      value: 93, color: '#6B7280' },
];

const tooltipStyle = { background: '#1a0f2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#FFF7EC' };

const Analytics: React.FC = () => {
  const [range, setRange] = useState('7d');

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

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Messages', value: '247', change: '+12%', up: true },
          { label: 'AI Processed',   value: '234', change: '94.7%', up: true },
          { label: 'Tasks Created',  value: '89',  change: '+8', up: true },
          { label: 'Avg Response Time', value: '3.2s', change: '-0.4s', up: true },
        ].map((s, i) => (
          <div key={i} className="card">
            <div className="text-2xl font-bold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>{s.value}</div>
            <div className="text-sm mb-2" style={{ color: 'var(--color-cool-gray)' }}>{s.label}</div>
            <div className="text-xs font-semibold px-2 py-0.5 rounded-full inline-block" style={{ background: 'rgba(16,185,129,0.15)', color: '#6EE7B7' }}>{s.change}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Activity line */}
        <div className="card">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--color-electric-orange)' }} />
            <h3 className="font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Message Activity</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={activity}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 12 }} />
              <YAxis stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="messages" stroke="#FF8A32" strokeWidth={2} dot={{ fill: '#FF8A32', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Intent bar */}
        <div className="card">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
            <h3 className="font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Intent Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={intents} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 12 }} />
              <YAxis type="category" dataKey="name" stroke="#9B95A1" tick={{ fill: '#9B95A1', fontSize: 11 }} width={70} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#A855F7" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority pie */}
        <div className="card">
          <h3 className="font-bold mb-6" style={{ color: 'var(--color-warm-ivory)' }}>Priority Breakdown</h3>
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
        </div>

        {/* Task completion */}
        <div className="card">
          <h3 className="font-bold mb-4" style={{ color: 'var(--color-warm-ivory)' }}>Task Completion Rate</h3>
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1a0f2e" strokeWidth="2.5" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#10B981" strokeWidth="2.5"
                  strokeDasharray="73 100" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold" style={{ color: '#10B981' }}>73%</span>
                <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>completed</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div><div className="font-bold text-lg" style={{ color: '#10B981' }}>65</div><div style={{ color: 'var(--color-cool-gray)' }}>Done</div></div>
            <div><div className="font-bold text-lg" style={{ color: '#FF8A32' }}>15</div><div style={{ color: 'var(--color-cool-gray)' }}>Active</div></div>
            <div><div className="font-bold text-lg" style={{ color: '#6B7280' }}>9</div><div style={{ color: 'var(--color-cool-gray)' }}>Pending</div></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
