import React, { useState, useEffect } from 'react';
import { Network, Zap, CheckCircle, XCircle, Clock, ChevronDown } from 'lucide-react';

const AGENTS = [
  { id: 'transcription', name: 'Transcription Agent', icon: '🎙️', color: '#3B82F6',  desc: 'Converts audio to text using AI speech recognition', input: 'Audio File', output: 'Transcription + Confidence', avgMs: 1240, successRate: 98.2 },
  { id: 'intent',        name: 'Intent Agent',         icon: '🧠', color: '#A855F7',  desc: 'Classifies the purpose and intent of the message',   input: 'Transcription Text', output: 'Intent + Categories', avgMs: 380, successRate: 94.7 },
  { id: 'priority',      name: 'Priority Agent',       icon: '⚡', color: '#FF8A32',  desc: 'Determines urgency level with reasoning',           input: 'Transcription + Intent', output: 'Priority + Reasons', avgMs: 290, successRate: 96.1 },
  { id: 'extraction',    name: 'Action Extraction',    icon: '🔍', color: '#67E8F9',  desc: 'Extracts tasks, entities, dates, commitments',       input: 'Full Analysis', output: 'Tasks + Entities + Dates', avgMs: 520, successRate: 91.3 },
  { id: 'response',      name: 'Response Agent',       icon: '💬', color: '#6EE7B7',  desc: 'Generates contextual AI replies in various tones',   input: 'All Previous Outputs', output: 'Draft Reply + Tone', avgMs: 890, successRate: 89.5 },
  { id: 'quality',       name: 'Quality Review Agent', icon: '✅', color: '#10B981',  desc: 'Validates all outputs for accuracy and consistency', input: 'All Agent Outputs', output: 'Score + Issues', avgMs: 210, successRate: 99.1 },
];

type ExecStatus = 'pending' | 'running' | 'done' | 'error';

const AgentCenter: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, ExecStatus>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const runPipeline = () => {
    setRunning(true); setElapsed(0);
    const init: Record<string, ExecStatus> = {};
    AGENTS.forEach(a => { init[a.id] = 'pending'; });
    setStatuses(init);

    let delay = 0;
    AGENTS.forEach((agent, i) => {
      setTimeout(() => {
        setStatuses(prev => ({ ...prev, [agent.id]: 'running' }));
        setTimeout(() => {
          setStatuses(prev => ({ ...prev, [agent.id]: Math.random() > 0.05 ? 'done' : 'error' }));
          if (i === AGENTS.length - 1) setRunning(false);
        }, agent.avgMs);
      }, delay);
      delay += agent.avgMs + 100;
    });
  };

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed(e => e + 100), 100);
    return () => clearInterval(t);
  }, [running]);

  const statusIcon = (s: ExecStatus) => {
    if (s === 'running') return <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--color-neon-violet)', borderTopColor: 'transparent' }} />;
    if (s === 'done')    return <CheckCircle className="w-4 h-4" style={{ color: '#10B981' }} />;
    if (s === 'error')   return <XCircle className="w-4 h-4" style={{ color: '#EF4444' }} />;
    return <div className="w-4 h-4 rounded-full" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }} />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Agent Command Center</h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>Monitor and control all AI processing agents</p>
        </div>
        <button onClick={runPipeline} disabled={running}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50"
          style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
          <Zap className="w-5 h-5" />
          {running ? `Running… ${(elapsed/1000).toFixed(1)}s` : 'Run Demo Pipeline'}
        </button>
      </div>

      {/* Pipeline flow */}
      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <Network className="w-5 h-5" style={{ color: 'var(--color-soft-cyan)' }} />
          <h2 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Agent Pipeline</h2>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {AGENTS.map((agent, i) => {
            const s = statuses[agent.id] ?? 'pending';
            return (
              <React.Fragment key={agent.id}>
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 ${s === 'running' ? 'scale-110' : ''}`}
                    style={{
                      background: s === 'done' ? `${agent.color}30` : s === 'running' ? `${agent.color}50` : 'var(--glass-bg)',
                      border: `2px solid ${s !== 'pending' ? agent.color : 'var(--glass-border)'}`,
                      boxShadow: s === 'running' ? `0 0 20px ${agent.color}60` : 'none',
                    }}>
                    {agent.icon}
                  </div>
                  <div className="flex items-center gap-1">{statusIcon(s)}</div>
                  <span className="text-xs text-center w-16" style={{ color: 'var(--color-cool-gray)' }}>{agent.name.split(' ')[0]}</span>
                </div>
                {i < AGENTS.length - 1 && (
                  <div className="flex-1 h-0.5 min-w-4 mt-[-28px]" style={{ background: statuses[AGENTS[i+1].id] && statuses[AGENTS[i+1].id] !== 'pending' ? AGENTS[i].color : 'var(--glass-border)', transition: 'background 0.5s' }} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Agent cards */}
      <div className="space-y-3">
        {AGENTS.map((agent) => {
          const s = statuses[agent.id] ?? 'pending';
          const isOpen = expanded === agent.id;
          return (
            <div key={agent.id} className="card transition-all duration-200" style={{ borderColor: s === 'running' ? agent.color : 'var(--glass-dark-border)', boxShadow: s === 'running' ? `0 0 15px ${agent.color}30` : undefined }}>
              <div className="flex items-center gap-4 cursor-pointer" onClick={() => setExpanded(isOpen ? null : agent.id)}>
                <div className="text-2xl">{agent.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>{agent.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: s === 'done' ? 'rgba(16,185,129,0.15)' : s === 'running' ? 'rgba(168,85,247,0.15)' : s === 'error' ? 'rgba(239,68,68,0.15)' : 'var(--glass-bg)', color: s === 'done' ? '#6EE7B7' : s === 'running' ? '#C084FC' : s === 'error' ? '#FCA5A5' : 'var(--color-cool-gray)' }}>
                      {s === 'pending' ? 'Idle' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>{agent.desc}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-semibold" style={{ color: agent.color }}>{agent.successRate}%</div>
                  <div className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>success</div>
                </div>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} style={{ color: 'var(--color-cool-gray)' }} />
              </div>

              {isOpen && (
                <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-4 text-sm" style={{ borderColor: 'var(--glass-border)' }}>
                  <div>
                    <span style={{ color: 'var(--color-cool-gray)' }}>Input: </span>
                    <span style={{ color: 'var(--color-warm-ivory)' }}>{agent.input}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-cool-gray)' }}>Output: </span>
                    <span style={{ color: 'var(--color-warm-ivory)' }}>{agent.output}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-cool-gray)' }}>Avg time: </span>
                    <span style={{ color: agent.color }}>{agent.avgMs}ms</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-cool-gray)' }}>Success rate: </span>
                    <span style={{ color: '#10B981' }}>{agent.successRate}%</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AgentCenter;
