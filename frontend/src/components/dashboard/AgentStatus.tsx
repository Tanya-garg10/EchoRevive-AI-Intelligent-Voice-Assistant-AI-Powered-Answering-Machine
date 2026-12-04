import React from 'react';
import { Network, Zap } from 'lucide-react';

type AgentStatusInfo = {
  id: string;
  name: string;
  status: string; // online | demo | offline
  model?: string | null;
  note?: string | null;
};

const ICONS: Record<string, string> = {
  transcription: '🎙️', intent: '🧠', priority: '⚡',
  extraction: '🔍', response: '💬', quality: '✅',
};
const COLORS: Record<string, string> = {
  transcription: '#3B82F6', intent: '#A855F7', priority: '#FF8A32',
  extraction: '#67E8F9', response: '#6EE7B7', quality: '#10B981',
};

const statusStyle: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  online:  { bg: 'rgba(16,185,129,0.15)', text: '#6EE7B7', dot: '#10B981', label: 'online' },
  demo:    { bg: 'rgba(255,138,50,0.15)',  text: '#FDBA74', dot: '#FF8A32', label: 'demo' },
  offline: { bg: 'rgba(107,114,128,0.15)', text: '#9CA3AF', dot: '#6B7280', label: 'offline' },
};

const AgentStatus: React.FC<{ agents: AgentStatusInfo[] }> = ({ agents }) => {
  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <Network className="w-5 h-5" style={{ color: 'var(--color-soft-cyan)' }} />
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Agent Command Status</h2>
      </div>

      {agents.length === 0 ? (
        <p className="text-sm py-6 text-center" style={{ color: 'var(--color-cool-gray)' }}>Agent status unavailable — backend offline.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {agents.map((agent) => {
            const ss = statusStyle[agent.status] || statusStyle.offline;
            const color = COLORS[agent.id] || '#A855F7';
            return (
              <div key={agent.id} className="p-4 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{ICONS[agent.id] || '🤖'}</span>
                    <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>{agent.name.replace(' Agent', '')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: ss.bg, color: ss.text }}>
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: ss.dot }} />
                    {ss.label}
                  </div>
                </div>
                <div className="text-xs truncate" style={{ color: 'var(--color-cool-gray)' }}>
                  {agent.model || agent.note || 'Configured'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--glass-border)' }}>
        <span style={{ color: 'var(--color-cool-gray)' }}>Live status from backend</span>
        <a href="/app/agents" className="flex items-center gap-1 hover:underline" style={{ color: 'var(--color-electric-orange)' }}>
          Command Center <Zap className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};

export default AgentStatus;
