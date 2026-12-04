import React, { useState, useEffect, useCallback } from 'react';
import { Network, RefreshCw, CheckCircle, XCircle, Clock, ChevronDown, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

const AGENT_COLORS: Record<string, string> = {
  transcription: '#3B82F6',
  intent: '#A855F7',
  priority: '#FF8A32',
  extraction: '#67E8F9',
  response: '#6EE7B7',
  quality: '#10B981',
};

const AGENT_ICONS: Record<string, string> = {
  transcription: '🎙️',
  intent: '🧠',
  priority: '⚡',
  extraction: '🔍',
  response: '💬',
  quality: '✅',
};

type AgentInfo = {
  id: string;
  name: string;
  description: string;
  status: string;
  configured: boolean;
  model: string | null;
  note: string | null;
};

type Execution = {
  message_id: string;
  sender: string;
  priority: string;
  intent: string;
  status: string;
  summary: string | null;
  created_at: string | null;
  agents: {
    agent: string;
    status: string;
    duration_ms: number;
    model: string | null;
    error: string | null;
    output_preview: unknown;
  }[];
};

const statusLabel = (s: string) =>
  s === 'online' ? 'Online' : s === 'demo' ? 'Demo Mode' : s === 'offline' ? 'Not Configured' : s;

const AgentCenter: React.FC = () => {
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedExec, setExpandedExec] = useState<number | null>(null);
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statusRes, execRes] = await Promise.all([
        api.agentStatus(),
        api.agentExecutions(20),
      ]);
      setAgents(statusRes.agents);
      setExecutions(execRes.executions);
    } catch (e: any) {
      setError(e.message || 'Failed to load agent data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Aggregate real stats per agent from executions
  const agentStats = (agentId: string) => {
    const runs = executions.flatMap(ex => ex.agents.filter(a => a.agent === agentId));
    const done = runs.filter(r => r.status === 'completed').length;
    const failed = runs.filter(r => r.status === 'failed').length;
    const avgMs = runs.length
      ? Math.round(runs.reduce((s, r) => s + (r.duration_ms || 0), 0) / runs.length)
      : null;
    return { runs: runs.length, done, failed, avgMs };
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Agent Command Center</h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>Real AI pipeline agents and their execution history</p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50"
          style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-warm-ivory)' }}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>
          {error} — is the backend running?
        </div>
      )}

      {/* Agent status cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map(agent => {
          const color = AGENT_COLORS[agent.id] || '#A855F7';
          const stats = agentStats(agent.id);
          const isOpen = expandedAgent === agent.id;
          return (
            <div key={agent.id} className="card cursor-pointer transition-all duration-200"
              style={{ borderColor: isOpen ? color : 'var(--glass-dark-border)' }}
              onClick={() => setExpandedAgent(isOpen ? null : agent.id)}>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
                  {AGENT_ICONS[agent.id] || '🤖'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--color-warm-ivory)' }}>{agent.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: agent.status === 'online' ? 'rgba(16,185,129,0.15)' : agent.status === 'demo' ? 'rgba(255,138,50,0.15)' : 'rgba(107,114,128,0.15)',
                        color: agent.status === 'online' ? '#6EE7B7' : agent.status === 'demo' ? '#FDBA74' : '#9CA3AF',
                      }}>
                      {statusLabel(agent.status)}
                    </span>
                  </div>
                  <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--color-cool-gray)' }}>{agent.description}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--glass-border)' }}>
                <span style={{ color: 'var(--color-cool-gray)' }}>
                  {stats.runs > 0 ? `${stats.runs} runs · avg ${stats.avgMs}ms` : 'No executions yet'}
                </span>
                {stats.failed > 0 && (
                  <span className="flex items-center gap-1" style={{ color: '#FCA5A5' }}>
                    <AlertTriangle className="w-3 h-3" />{stats.failed} failed
                  </span>
                )}
              </div>
              {isOpen && (
                <div className="mt-3 pt-3 border-t space-y-2 text-xs" style={{ borderColor: 'var(--glass-border)' }}>
                  {agent.model && <div><span style={{ color: 'var(--color-cool-gray)' }}>Model: </span><span style={{ color: 'var(--color-warm-ivory)' }}>{agent.model}</span></div>}
                  {agent.note && <div style={{ color: '#FDBA74' }}>{agent.note}</div>}
                  <div style={{ color: 'var(--color-cool-gray)' }}>Completed: {stats.done} · Failed: {stats.failed}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pipeline flow */}
      {agents.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Network className="w-5 h-5" style={{ color: 'var(--color-soft-cyan)' }} />
            <h2 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Pipeline Flow</h2>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {agents.map((agent, i) => {
              const color = AGENT_COLORS[agent.id] || '#A855F7';
              const online = agent.status === 'online';
              return (
                <React.Fragment key={agent.id}>
                  <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                      style={{
                        background: online ? `${color}25` : 'var(--glass-bg)',
                        border: `2px solid ${online ? color : 'var(--glass-border)'}`,
                        opacity: online ? 1 : 0.5,
                      }}>
                      {AGENT_ICONS[agent.id] || '🤖'}
                    </div>
                    <span className="text-xs text-center w-16" style={{ color: 'var(--color-cool-gray)' }}>{agent.name.split(' ')[0]}</span>
                  </div>
                  {i < agents.length - 1 && (
                    <div className="flex-1 h-0.5 min-w-4 mt-[-18px]" style={{ background: agents[i + 1]?.status === 'online' ? AGENT_COLORS[agents[i + 1].id] || '#A855F7' : 'var(--glass-border)' }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          <p className="text-xs mt-3" style={{ color: 'var(--color-cool-gray)' }}>
            Audio → Transcription → Intent → Priority → Extraction → Response → Quality
          </p>
        </div>
      )}

      {/* Execution history */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5" style={{ color: 'var(--color-electric-orange)' }} />
          <h2 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Recent Executions</h2>
          <span className="text-xs ml-auto" style={{ color: 'var(--color-cool-gray)' }}>{executions.length} pipeline runs</span>
        </div>

        {loading && executions.length === 0 ? (
          <div className="space-y-2 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-14 rounded-xl" style={{ background: 'var(--glass-bg)' }} />)}
          </div>
        ) : executions.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>No pipeline executions yet.</p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>Upload a voice message in Recording Studio to see real agent runs here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {executions.map((ex, idx) => {
              const isOpen = expandedExec === idx;
              const totalMs = ex.agents.reduce((s, a) => s + (a.duration_ms || 0), 0);
              return (
                <div key={idx} className="rounded-xl overflow-hidden" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <button className="w-full flex items-center gap-3 p-4 text-left" onClick={() => setExpandedExec(isOpen ? null : idx)}>
                    <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: '#10B981' }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate" style={{ color: 'var(--color-warm-ivory)' }}>{ex.sender}</div>
                      <div className="text-xs truncate" style={{ color: 'var(--color-cool-gray)' }}>
                        {ex.intent} · {ex.priority} priority · {ex.agents.length} agents · {totalMs}ms
                      </div>
                    </div>
                    <span className="text-xs flex-shrink-0" style={{ color: 'var(--color-cool-gray)' }}>
                      {ex.created_at ? new Date(ex.created_at).toLocaleString() : ''}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} style={{ color: 'var(--color-cool-gray)' }} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 space-y-2">
                      {ex.agents.map((a, i) => (
                        <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg text-xs"
                          style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)' }}>
                          {a.status === 'completed'
                            ? <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#10B981' }} />
                            : a.status === 'failed'
                              ? <XCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                              : <Clock className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#9CA3AF' }} />}
                          <span className="font-medium capitalize" style={{ color: 'var(--color-warm-ivory)' }}>{a.agent}</span>
                          <span style={{ color: 'var(--color-cool-gray)' }}>{a.duration_ms}ms</span>
                          {a.model && <span style={{ color: 'var(--color-cool-gray)' }}>· {a.model}</span>}
                          {a.error && <span style={{ color: '#FCA5A5' }}>· {a.error}</span>}
                        </div>
                      ))}
                      {ex.summary && (
                        <p className="text-xs pt-1" style={{ color: 'var(--color-cool-gray)' }}>{ex.summary}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentCenter;
