import React, { useState, useEffect, useMemo } from 'react';
import { GitBranch, Users, MessageSquare, CheckSquare, Loader2, Search } from 'lucide-react';
import { api, Conversation, VoiceMessage, MessageTask } from '../services/api';

type NodeType = 'contact' | 'message' | 'task';
type GNode = { id: string; type: NodeType; label: string; sub?: string; color: string; x: number; y: number; ref?: any };
type GEdge = { from: string; to: string };

const TYPE_COLORS: Record<NodeType, string> = { contact: '#A855F7', message: '#FF8A32', task: '#10B981' };
const TYPE_ICON: Record<NodeType, React.FC<any>> = { contact: Users, message: MessageSquare, task: CheckSquare };

const MemoryGraph: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [tasks, setTasks] = useState<MessageTask[]>([]);
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [conv, taskRes, msgRes] = await Promise.all([
          api.listConversations(1),
          api.listTasks({ page_size: 100 }),
          api.listMessages({ page_size: 50 }),
        ]);
        setConversations(conv.conversations);
        setTasks(taskRes.tasks);
        setMessages(msgRes.messages);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Build graph: contacts → their messages → their tasks
  const { nodes, edges } = useMemo(() => {
    const ns: GNode[] = [];
    const es: GEdge[] = [];
    const contacts = conversations.slice(0, 8);
    const msgsByContact = new Map<string, VoiceMessage[]>();

    messages.forEach(m => {
      const c = m.sender_name || m.sender_phone || m.sender_email || 'Unknown';
      if (!msgsByContact.has(c)) msgsByContact.set(c, []);
      msgsByContact.get(c)!.push(m);
    });

    const tasksByMessage = new Map<string, MessageTask[]>();
    tasks.forEach(t => {
      if (!t.message_id || t.message_id === 'manual') return;
      if (!tasksByMessage.has(t.message_id)) tasksByMessage.set(t.message_id, []);
      tasksByMessage.get(t.message_id)!.push(t);
    });

    // Layout: contacts left column, messages middle, tasks right
    const contactY = (i: number, n: number) => 10 + (i * 80) / Math.max(n - 1, 1);
    contacts.forEach((c, i) => {
      const id = `c:${c.contact}`;
      ns.push({ id, type: 'contact', label: c.contact.slice(0, 18), sub: `${c.message_count} msgs`, color: TYPE_COLORS.contact, x: 12, y: contactY(i, contacts.length), ref: c });
      const cMsgs = (msgsByContact.get(c.contact) || []).slice(0, 3);
      cMsgs.forEach((m, j) => {
        const mid = `m:${m.id}`;
        ns.push({
          id: mid, type: 'message',
          label: (m.title || m.summary || 'Message').slice(0, 20),
          sub: m.priority, color: TYPE_COLORS.message, x: 50, y: 8 + j * 30 + i * 4, ref: m,
        });
        es.push({ from: id, to: mid });
        (tasksByMessage.get(m.id) || []).slice(0, 2).forEach((t, k) => {
          const tid = `t:${t.id}`;
          ns.push({
            id: tid, type: 'task',
            label: t.title.slice(0, 20), sub: t.status, color: TYPE_COLORS.task,
            x: 86, y: 12 + k * 25 + j * 12, ref: t,
          });
          es.push({ from: mid, to: tid });
        });
      });
    });

    // Manual tasks with no message
    tasks.filter(t => t.message_id === 'manual' || !t.message_id).slice(0, 5).forEach((t, i) => {
      const tid = `t:${t.id}`;
      ns.push({ id: tid, type: 'task', label: t.title.slice(0, 20), sub: 'manual', color: TYPE_COLORS.task, x: 86, y: 80 + i * 4, ref: t });
    });

    return { nodes: ns, edges: es };
  }, [conversations, messages, tasks]);

  const filteredNodes = useMemo(() => {
    if (!query.trim()) return nodes;
    const q = query.toLowerCase();
    return nodes.filter(n => n.label.toLowerCase().includes(q) || (n.sub || '').toLowerCase().includes(q));
  }, [nodes, query]);

  const sel = nodes.find(n => n.id === selected);
  const selEdges = sel ? edges.filter(e => e.from === sel.id || e.to === sel.id) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Memory Graph</h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>Relationships between contacts, messages and tasks — built from your real data</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-cool-gray)' }} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Filter nodes…"
            className="pl-9 pr-4 py-2 rounded-xl text-sm w-56"
            style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-warm-ivory)' }} />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Graph canvas */}
        <div className="lg:col-span-3 card" style={{ minHeight: '480px', position: 'relative' }}>
          {loading ? (
            <div className="h-full flex items-center justify-center gap-2" style={{ color: 'var(--color-cool-gray)' }}>
              <Loader2 className="w-5 h-5 animate-spin" /> Building memory graph…
            </div>
          ) : nodes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2" style={{ color: 'var(--color-cool-gray)' }}>
              <GitBranch className="w-10 h-10" />
              <p className="text-sm">No conversation data yet. Upload voice messages to build your memory graph.</p>
            </div>
          ) : (
            <svg width="100%" height="440" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
              {edges.map((e, i) => {
                const from = nodes.find(n => n.id === e.from);
                const to = nodes.find(n => n.id === e.to);
                if (!from || !to) return null;
                const active = selected && (e.from === selected || e.to === selected);
                return (
                  <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                    stroke={active ? 'rgba(255,138,50,0.6)' : 'rgba(255,255,255,0.08)'}
                    strokeWidth={active ? 0.7 : 0.35} />
                );
              })}
              {filteredNodes.map(n => {
                const Icon = TYPE_ICON[n.type];
                const isSel = selected === n.id;
                const dimmed = query && !n.label.toLowerCase().includes(query.toLowerCase());
                return (
                  <g key={n.id} style={{ cursor: 'pointer', opacity: dimmed ? 0.3 : 1 }}
                    onClick={() => setSelected(n.id === selected ? null : n.id)}>
                    <circle cx={n.x} cy={n.y} r={isSel ? 5 : 3.6}
                      fill={n.color} fillOpacity={0.18} stroke={n.color} strokeWidth={isSel ? 1.4 : 0.8}
                      style={{ filter: isSel ? `drop-shadow(0 0 3px ${n.color})` : 'none', transition: 'all 0.2s' }} />
                    <text x={n.x} y={n.y + 7} textAnchor="middle" fontSize="2.4" fill="rgba(255,247,236,0.75)">{n.label}</text>
                  </g>
                );
              })}
            </svg>
          )}

          <div className="absolute bottom-4 left-4 flex flex-wrap gap-3">
            {(Object.keys(TYPE_COLORS) as NodeType[]).map(type => (
              <div key={type} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-cool-gray)' }}>
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: TYPE_COLORS[type] }} />
                {type.charAt(0).toUpperCase() + type.slice(1)}s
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
                {React.createElement(TYPE_ICON[sel.type], { className: 'w-5 h-5', style: { color: sel.color } })}
              </div>
              <div className="text-center">
                <div className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>{sel.label}</div>
                <div className="text-sm capitalize" style={{ color: sel.color }}>{sel.type}</div>
              </div>
              <div className="pt-3 border-t space-y-2 text-sm" style={{ borderColor: 'var(--glass-border)' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--color-cool-gray)' }}>Connections</span>
                  <span style={{ color: 'var(--color-warm-ivory)' }}>{selEdges.length}</span>
                </div>
                {sel.type === 'contact' && sel.ref && (
                  <>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Messages</span><span style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.message_count}</span></div>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Open tasks</span><span style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.open_tasks}</span></div>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Last contact</span><span style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.last_message_at ? new Date(sel.ref.last_message_at).toLocaleDateString() : '—'}</span></div>
                  </>
                )}
                {sel.type === 'message' && sel.ref && (
                  <>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Priority</span><span className="capitalize" style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.priority}</span></div>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Intent</span><span style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.ai_intent || '—'}</span></div>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Date</span><span style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.created_at ? new Date(sel.ref.created_at).toLocaleDateString() : '—'}</span></div>
                  </>
                )}
                {sel.type === 'task' && sel.ref && (
                  <>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Status</span><span className="capitalize" style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.status}</span></div>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Priority</span><span className="capitalize" style={{ color: 'var(--color-warm-ivory)' }}>{sel.ref.priority}</span></div>
                    {sel.ref.due_date && <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Due</span><span style={{ color: 'var(--color-warm-ivory)' }}>{new Date(sel.ref.due_date).toLocaleDateString()}</span></div>}
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Select any node to see its details and connections. Nodes are built from your real conversations, messages and tasks.</p>
              <div className="mt-4 space-y-2 max-h-72 overflow-y-auto">
                {nodes.slice(0, 12).map(n => (
                  <button key={n.id} onClick={() => setSelected(n.id)}
                    className="w-full flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-all duration-200 hover:bg-opacity-50"
                    style={{ background: 'var(--glass-bg)' }}>
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: n.color }} />
                    <span className="truncate" style={{ color: 'var(--color-warm-ivory)' }}>{n.label}</span>
                    <span className="ml-auto text-xs capitalize flex-shrink-0" style={{ color: 'var(--color-cool-gray)' }}>{n.type}</span>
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
