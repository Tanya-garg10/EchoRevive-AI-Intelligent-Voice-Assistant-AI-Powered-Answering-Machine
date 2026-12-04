import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Brain, CheckCircle, Archive, Mic, Clock, ChevronRight, Volume2 } from 'lucide-react';
import api, { VoiceMessage, GeneratedReply } from '../services/api';

interface InboxMessage {
  id: string;
  from: string;
  company: string;
  duration: string;
  time: string;
  priority: string;
  intent: string;
  unread: boolean;
  transcription: string;
  summary: string;
  tasks: string[];
  sentiment: string;
  raw: VoiceMessage;
}

const fmtDuration = (s?: number | null) => {
  if (!s) return '0:00';
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const fmtTime = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const toInboxMessage = (m: VoiceMessage): InboxMessage => ({
  id: m.id,
  from: m.sender_name || m.sender_phone || 'Unknown Caller',
  company: m.sender_phone || '',
  duration: fmtDuration(m.audio_duration),
  time: fmtTime(m.created_at),
  priority: (m.priority || 'normal').toUpperCase(),
  intent: m.ai_intent ? m.ai_intent.replace(/_/g, ' ') : 'unknown',
  unread: m.status === 'unread',
  transcription: m.transcription?.text || '',
  summary: m.summary || m.analysis?.summary || '',
  tasks: (m.tasks || []).map(t => t.title),
  sentiment: m.ai_sentiment || m.analysis?.emotion || 'neutral',
  raw: m,
});

const priorityStyle: Record<string, { bg: string; text: string }> = {
  CRITICAL: { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5' },
  HIGH:     { bg: 'rgba(255,138,50,0.15)', text: '#FF8A32' },
  NORMAL:   { bg: 'rgba(59,130,246,0.15)', text: '#93C5FD' },
  LOW:      { bg: 'rgba(107,114,128,0.15)', text: '#9CA3AF' },
};

const VoiceInbox: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [selected, setSelected] = useState<InboxMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [filter, setFilter] = useState(searchParams.get('status') === 'unread' ? 'UNREAD' : 'ALL');
  const [reply, setReply] = useState<GeneratedReply | null>(null);
  const [replyLoading, setReplyLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await api.listMessages({ page_size: 50 });
      const mapped = res.messages.map(toInboxMessage);
      setMessages(mapped);
      if (mapped.length > 0 && !selected) {
        // fetch full detail for the first message
        const detail = await api.getMessage(mapped[0].id);
        const full = toInboxMessage(detail);
        setSelected(full);
        setMessages(prev => prev.map(m => m.id === full.id ? full : m));
      }
    } catch (e: any) {
      setApiError(e?.message || 'Cannot reach backend');
      setMessages([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { loadMessages(); }, [loadMessages]);

  const selectMessage = async (msg: InboxMessage) => {
    setSelected(msg);
    setReply(null);
    try {
      const detail = await api.getMessage(msg.id);
      const full = toInboxMessage(detail);
      setSelected(full);
      setMessages(prev => prev.map(m => m.id === full.id ? full : m));
      // refresh list statuses (message is now read)
      loadMessages();
    } catch { /* keep list version */ }
  };

  const generateReply = async () => {
    if (!selected) return;
    setReplyLoading(true);
    try {
      const res = await api.generateReply(selected.id, 'professional');
      setReply(res.reply);
    } catch (e: any) {
      setApiError(e?.message || 'Reply generation failed');
    } finally {
      setReplyLoading(false);
    }
  };

  const speakReply = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const filtered = messages.filter(m => {
    const q = search.toLowerCase();
    const matchesFilter = filter === 'ALL' ? true
      : filter === 'UNREAD' ? m.unread
      : m.priority === filter;
    return matchesFilter && (
      !q ||
      m.from.toLowerCase().includes(q) ||
      m.company.toLowerCase().includes(q) ||
      m.summary.toLowerCase().includes(q) ||
      m.transcription.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex gap-6 h-[calc(100vh-180px)]">
      {/* Master list */}
      <div className="w-96 flex-shrink-0 flex flex-col card p-0 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b" style={{ borderColor: 'var(--glass-border)' }}>
          <h1 className="text-xl font-bold mb-3" style={{ color: 'var(--color-warm-ivory)' }}>Voice Inbox</h1>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg mb-3" style={{ background: 'var(--color-midnight-plum)', border: '1px solid var(--glass-border)' }}>
            <Search className="w-4 h-4" style={{ color: 'var(--color-cool-gray)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search messages..." className="flex-1 bg-transparent border-none outline-none text-sm"
              style={{ color: 'var(--color-warm-ivory)' }} />
          </div>
          {/* Filter tabs */}
          <div className="flex gap-1">
            {['ALL','UNREAD','CRITICAL','HIGH','NORMAL','LOW'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="flex-1 py-1 rounded-lg text-xs font-medium transition-all duration-200"
                style={filter === f ? { background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' } : { color: 'var(--color-cool-gray)' }}>
                {f === 'ALL' ? 'All' : f === 'UNREAD' ? 'Unread' : f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Message list */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="p-6 text-center text-sm" style={{ color: 'var(--color-cool-gray)' }}>Loading messages…</div>
          )}
          {!loading && apiError && (
            <div className="p-6 text-center">
              <p className="text-sm mb-3" style={{ color: '#FCA5A5' }}>{apiError}</p>
              <button onClick={loadMessages} className="text-xs px-3 py-1.5 rounded-lg"
                style={{ background: 'var(--glass-bg)', color: 'var(--color-warm-ivory)' }}>Retry</button>
            </div>
          )}
          {!loading && !apiError && filtered.length === 0 && (
            <div className="p-6 text-center text-sm" style={{ color: 'var(--color-cool-gray)' }}>No messages found</div>
          )}
          {filtered.map(msg => {
            const pc = priorityStyle[msg.priority];
            const isSelected = selected?.id === msg.id;
            return (
              <div key={msg.id} onClick={() => selectMessage(msg)}
                className="flex items-start gap-3 p-4 cursor-pointer border-b transition-all duration-200"
                style={{
                  borderColor: 'var(--glass-border)',
                  background: isSelected ? 'rgba(255,138,50,0.08)' : 'transparent',
                  borderLeft: isSelected ? '3px solid var(--color-electric-orange)' : '3px solid transparent',
                }}>
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                    style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
                    {msg.from.charAt(0)}
                  </div>
                  {msg.unread && <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full" style={{ background: 'var(--color-error)' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className={`text-sm font-semibold ${msg.unread ? '' : 'opacity-70'}`} style={{ color: 'var(--color-warm-ivory)' }}>{msg.from}</span>
                    <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{msg.duration}</span>
                  </div>
                  <p className="text-xs truncate mb-1.5" style={{ color: 'var(--color-cool-gray)' }}>{msg.transcription.substring(0,60)}…</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: pc.bg, color: pc.text }}>{msg.priority}</span>
                    <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{msg.time}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail panel */}
      <div className="flex-1 card overflow-y-auto">
        {!selected ? (
          <div className="h-full flex items-center justify-center text-sm" style={{ color: 'var(--color-cool-gray)' }}>
            Select a message to view details
          </div>
        ) : (<>
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold"
                style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
                {selected.from.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>{selected.from}</h2>
                <p style={{ color: 'var(--color-cool-gray)' }}>{selected.company} · {selected.time}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge" style={{ background: priorityStyle[selected.priority].bg, color: priorityStyle[selected.priority].text }}>{selected.priority}</span>
            <span className="badge" style={{ background: 'rgba(168,85,247,0.15)', color: '#C084FC' }}>{selected.intent}</span>
          </div>
        </div>

        {/* Audio player */}
        <div className="p-5 rounded-2xl mb-6" style={{ background: 'linear-gradient(135deg, #1a0f2e, #0d0718)', border: '1px solid #3D2060' }}>
          {selected.raw.audio_url && selected.raw.audio_available !== false ? (
            <audio controls src={api.audioUrl(selected.raw.audio_url)} className="w-full"
              style={{ accentColor: 'var(--color-electric-orange)' }} />
          ) : (
            <p className="text-sm text-center py-2" style={{ color: 'var(--color-cool-gray)' }}>Audio file unavailable (recording was removed)</p>
          )}
          <div className="flex justify-between mt-2">
            <span className="text-xs font-mono" style={{ color: 'var(--color-cool-gray)' }}>{selected.duration}</span>
          </div>
        </div>

        {/* Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Transcription */}
          <div className="md:col-span-2 p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Mic className="w-4 h-4" style={{ color: 'var(--color-soft-cyan)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Transcription</span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-cool-gray)' }}>"{selected.transcription}"</p>
          </div>

          {/* Summary */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4" style={{ color: 'var(--color-neon-violet)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>AI Summary</span>
            </div>
            <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>{selected.summary}</p>
          </div>

          {/* Tasks */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4" style={{ color: 'var(--color-success)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Extracted Tasks</span>
            </div>
            {selected.tasks.length === 0
              ? <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>No tasks detected</p>
              : selected.tasks.map((t, i) => (
                <div key={i} className="flex items-center gap-2 py-1.5">
                  <ChevronRight className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--color-electric-orange)' }} />
                  <span className="text-sm" style={{ color: 'var(--color-warm-ivory)' }}>{t}</span>
                </div>
              ))
            }
          </div>

          {/* Sentiment */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4" style={{ color: 'var(--color-warning)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Details</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Sentiment</span><span style={{ color: 'var(--color-warm-ivory)' }}>{selected.sentiment}</span></div>
              <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Duration</span><span style={{ color: 'var(--color-warm-ivory)' }}>{selected.duration}</span></div>
              <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Intent</span><span style={{ color: 'var(--color-warm-ivory)' }}>{selected.intent}</span></div>
            </div>
          </div>

          {/* Suggested reply */}
          {(reply || selected.raw.analysis?.suggested_response) && (
            <div className="md:col-span-2 p-4 rounded-xl" style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.3)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold" style={{ color: '#C084FC' }}>AI Suggested Reply</span>
                <button onClick={() => speakReply(reply?.reply_text || selected.raw.analysis?.suggested_response || '')}
                  className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(168,85,247,0.2)', color: '#C084FC' }}>
                  <Volume2 className="w-3 h-3" /> {speaking ? 'Speaking…' : 'Listen'}
                </button>
              </div>
              <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>
                {reply?.reply_text || selected.raw.analysis?.suggested_response}
              </p>
            </div>
          )}

          {/* Quick actions */}
          <div className="flex gap-2 md:col-span-2">
            <button onClick={generateReply} disabled={replyLoading}
              className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50"
              style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
              {replyLoading ? 'Generating…' : reply ? 'Regenerate Reply' : 'Generate Reply'}
            </button>
            <button
              onClick={async () => {
                try {
                  await api.updateMessage(selected.id, { status: 'archived' });
                  setMessages(prev => prev.filter(m => m.id !== selected.id));
                  setSelected(null);
                } catch { /* ignore */ }
              }}
              className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all duration-200"
              style={{ border: '2px solid var(--color-neon-violet)', color: 'var(--color-neon-violet)' }}>
              Archive
            </button>
            <button
              onClick={() => api.updateMessage(selected.id, { is_important: !selected.raw.is_important })}
              className="px-4 py-3 rounded-xl transition-all duration-200"
              style={{ border: '1px solid var(--glass-border)', color: 'var(--color-cool-gray)' }}>
              <Archive className="w-4 h-4" />
            </button>
          </div>
        </div>
        </>)}
      </div>
    </div>
  );
};

export default VoiceInbox;
