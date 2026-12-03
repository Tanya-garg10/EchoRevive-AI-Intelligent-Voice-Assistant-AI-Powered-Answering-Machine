import React from 'react';
import { Network, Zap } from 'lucide-react';

const agents = [
  { name: 'Transcription', icon: '🎙️', status: 'online',     rate: 98.2, lastRun: '2m ago',  color: '#3B82F6' },
  { name: 'Intent',        icon: '🧠', status: 'processing',  rate: 94.7, lastRun: 'running', color: '#A855F7' },
  { name: 'Priority',      icon: '⚡', status: 'online',      rate: 96.1, lastRun: '2m ago',  color: '#FF8A32' },
  { name: 'Extraction',    icon: '🔍', status: 'online',      rate: 91.3, lastRun: '5m ago',  color: '#67E8F9' },
  { name: 'Response',      icon: '💬', status: 'idle',        rate: 89.5, lastRun: '12m ago', color: '#6EE7B7' },
  { name: 'Quality',       icon: '✅', status: 'online',      rate: 99.1, lastRun: '2m ago',  color: '#10B981' },
];

const statusStyle: Record<string, { bg: string; text: string; dot: string }> = {
  online:     { bg: 'rgba(16,185,129,0.15)', text: '#6EE7B7', dot: '#10B981' },
  processing: { bg: 'rgba(168,85,247,0.15)', text: '#C084FC', dot: '#A855F7' },
  idle:       { bg: 'rgba(107,114,128,0.15)', text: '#9CA3AF', dot: '#6B7280' },
  error:      { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5', dot: '#EF4444' },
};

const AgentStatus: React.FC = () => {
  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <Network className="w-5 h-5" style={{ color: 'var(--color-soft-cyan)' }} />
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Agent Command Status</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {agents.map((agent) => {
          const ss = statusStyle[agent.status];
          return (
            <div key={agent.name} className="p-4 rounded-xl transition-all duration-200 hover:scale-[1.02]"
              style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{agent.icon}</span>
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>{agent.name}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: ss.bg, color: ss.text }}>
                  <div className={`w-1.5 h-1.5 rounded-full ${agent.status === 'processing' ? 'animate-pulse' : ''}`}
                    style={{ background: ss.dot }} />
                  {agent.status}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs mb-1" style={{ color: 'var(--color-cool-gray)' }}>Success Rate</div>
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
                      <div className="h-full rounded-full" style={{ width: `${agent.rate}%`, background: agent.color }} />
                    </div>
                    <span className="text-xs font-bold" style={{ color: agent.color }}>{agent.rate}%</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>Last run</div>
                  <div className="text-xs font-medium" style={{ color: agent.status === 'processing' ? '#C084FC' : 'var(--color-warm-ivory)' }}>
                    {agent.lastRun === 'running' ? (
                      <span className="flex items-center gap-1">
                        <Zap className="w-3 h-3 animate-pulse" style={{ color: '#A855F7' }} /> running
                      </span>
                    ) : agent.lastRun}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AgentStatus;
