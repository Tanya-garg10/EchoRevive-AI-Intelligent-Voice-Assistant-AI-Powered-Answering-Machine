import React, { useState } from 'react';
import { GitBranch, Users, MessageSquare, CheckSquare, Calendar } from 'lucide-react';

const NODES = [
  { id: 'sarah',   type: 'contact', label: 'Sarah Johnson', x: 50,  y: 20,  color: '#A855F7' },
  { id: 'john',    type: 'contact', label: 'John Smith',    x: 80,  y: 50,  color: '#A855F7' },
  { id: 'acme',    type: 'contact', label: 'Acme Corp',     x: 70,  y: 80,  color: '#A855F7' },
  { id: 'msg1',    type: 'message', label: 'Contract Call', x: 30,  y: 35,  color: '#FF8A32' },
  { id: 'msg2',    type: 'message', label: 'Proposal Call', x: 65,  y: 65,  color: '#FF8A32' },
  { id: 'task1',   type: 'task',    label: 'Sign Contract', x: 15,  y: 55,  color: '#10B981' },
  { id: 'task2',   type: 'task',    label: 'Send Proposal', x: 45,  y: 75,  color: '#10B981' },
  { id: 'date1',   type: 'date',    label: 'Dec 3 EOD',     x: 20,  y: 75,  color: '#67E8F9' },
  { id: 'topic1',  type: 'topic',   label: 'Contract',      x: 40,  y: 50,  color: '#FB7185' },
];

const EDGES = [
  { from: 'sarah', to: 'msg1' }, { from: 'msg1', to: 'task1' }, { from: 'msg1', to: 'topic1' },
  { from: 'task1', to: 'date1' }, { from: 'john', to: 'msg2' }, { from: 'msg2', to: 'task2' },
  { from: 'acme', to: 'msg2' }, { from: 'sarah', to: 'topic1' },
];

const typeIcon: Record<string, React.FC<any>> = { contact: Users, message: MessageSquare, task: CheckSquare, date: Calendar, topic: GitBranch };

const MemoryGraph: React.FC = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const sel = NODES.find(n => n.id === selected);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Memory Graph</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Explore relationships between contacts, messages, tasks and topics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Graph canvas */}
        <div className="lg:col-span-3 card" style={{ minHeight: '480px', position: 'relative' }}>
          <svg width="100%" height="440" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
            {/* Edges */}
            {EDGES.map((e, i) => {
              const from = NODES.find(n => n.id === e.from)!;
              const to   = NODES.find(n => n.id === e.to)!;
              return (
                <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                  stroke="rgba(255,255,255,0.1)" strokeWidth="0.4" />
              );
            })}
            {/* Nodes */}
            {NODES.map(n => {
              const Icon = typeIcon[n.type];
              const isSel = selected === n.id;
              return (
                <g key={n.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(n.id === selected ? null : n.id)}>
                  <circle cx={n.x} cy={n.y} r={isSel ? 5.5 : 4}
                    fill={n.color} fillOpacity={0.2} stroke={n.color} strokeWidth={isSel ? 1.5 : 0.8}
                    style={{ filter: isSel ? `drop-shadow(0 0 3px ${n.color})` : 'none', transition: 'all 0.2s' }} />
                  <text x={n.x} y={n.y + 7.5} textAnchor="middle" fontSize="2.5" fill="rgba(255,247,236,0.7)">{n.label}</text>
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-3">
            {Object.entries({ contact: '#A855F7', message: '#FF8A32', task: '#10B981', date: '#67E8F9', topic: '#FB7185' }).map(([type, color]) => (
              <div key={type} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-cool-gray)' }}>
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </div>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        <div className="card">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--color-warm-ivory)' }}>
            {sel ? 'Node Detail' : 'Click a Node'}
          </h3>
          {sel ? (
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto"
                style={{ background: `${sel.color}20`, border: `2px solid ${sel.color}` }}>
                {React.createElement(typeIcon[sel.type], { className: 'w-5 h-5', style: { color: sel.color } })}
              </div>
              <div className="text-center">
                <div className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>{sel.label}</div>
                <div className="text-sm capitalize" style={{ color: sel.color }}>{sel.type}</div>
              </div>
              <div className="pt-3 border-t space-y-2 text-sm" style={{ borderColor: 'var(--glass-border)' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--color-cool-gray)' }}>Connections</span>
                  <span style={{ color: 'var(--color-warm-ivory)' }}>
                    {EDGES.filter(e => e.from === sel.id || e.to === sel.id).length}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Select any node in the graph to view its details and connections.</p>
              <div className="mt-4 space-y-2">
                {NODES.slice(0,5).map(n => (
                  <button key={n.id} onClick={() => setSelected(n.id)}
                    className="w-full flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-all duration-200 hover:bg-opacity-50"
                    style={{ background: 'var(--glass-bg)' }}>
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: n.color }} />
                    <span style={{ color: 'var(--color-warm-ivory)' }}>{n.label}</span>
                    <span className="ml-auto text-xs capitalize" style={{ color: 'var(--color-cool-gray)' }}>{n.type}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemoryGraph;
