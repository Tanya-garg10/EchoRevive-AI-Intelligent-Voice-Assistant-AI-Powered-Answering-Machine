import React, { useState, useEffect } from 'react';
import { Brain, Mic, Target, Zap, CheckSquare, Calendar, Users, MessageSquare, AlertCircle, Loader2, ChevronDown } from 'lucide-react';
import { api, VoiceMessage } from '../services/api';

const confidenceColor = (c: number) => (c >= 90 ? '#10B981' : c >= 75 ? '#FF8A32' : '#EF4444');
const priorityBadge: Record<string, { bg: string; color: string }> = {
  critical: { bg: 'rgba(239,68,68,0.15)', color: '#FCA5A5' },
  high: { bg: 'rgba(255,138,50,0.15)', color: '#FDBA74' },
  normal: { bg: 'rgba(59,130,246,0.15)', color: '#93C5FD' },
  low: { bg: 'rgba(107,114,128,0.15)', color: '#9CA3AF' },
};

// Transparent completeness score — product-defined, not an accuracy measure.
function resurrectionScore(m: VoiceMessage): { total: number; parts: { label: string; score: number; max: number }[] } {
  const a = m.analysis;
  const hasTranscript = !!m.transcription?.text;
  const parts = [
    { label: 'Transcription', score: hasTranscript ? (m.transcription!.confidence >= 0.7 ? 20 : 12) : 0, max: 20 },
    { label: 'Intent detection', score: a ? Math.round((a.intent_confidence || 0) * 20) : 0, max: 20 },
    { label: 'Entity extraction', score: a?.named_entities?.length ? Math.min(20, a.named_entities.length * 5) : 0, max: 20 },
    { label: 'Task extraction', score: (m.task_count || 0) > 0 ? 20 : (a?.topics?.length ? 10 : 0), max: 20 },
    { label: 'Response readiness', score: a?.suggested_response ? 20 : 0, max: 20 },
  ];
  return { total: parts.reduce((s, p) => s + p.score, 0), parts };
}

const AIIntelligence: React.FC = () => {
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [message, setMessage] = useState<VoiceMessage | null>(null);
  const [tab, setTab] = useState<'analysis' | 'entities' | 'tasks' | 'response'>('analysis');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.listMessages({ page_size: 50 });
        const analyzed = res.messages.filter(m => m.analysis);
        setMessages(analyzed.length ? analyzed : res.messages);
        if (analyzed.length) {
          const detail = await api.getMessage(analyzed[0].id);
          setMessage(detail);
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectMessage = async (id: string) => {
    try {
      setMessage(await api.getMessage(id));
    } catch (e: any) {
      setError(e.message);
    }
  };

  const a = message?.analysis;
  const score = message ? resurrectionScore(message) : null;
  const pri = priorityBadge[message?.priority || 'normal'] || priorityBadge.normal;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>AI Intelligence Center</h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>Deep analysis of voice message intelligence</p>
        </div>
        <div className="relative">
          <select value={message?.id || ''} onChange={e => selectMessage(e.target.value)}
            className="px-3 py-2 pr-9 rounded-xl text-sm max-w-xs appearance-none"
            style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-warm-ivory)' }}>
            {loading && <option value="">Loading messages…</option>}
            {!loading && messages.length === 0 && <option value="">No messages yet</option>}
            {messages.map(m => (
              <option key={m.id} value={m.id}>
                {(m.sender_name || m.sender_phone || 'Unknown').slice(0, 30)} — {m.created_at ? new Date(m.created_at).toLocaleDateString() : ''}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-cool-gray)' }} />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 gap-2" style={{ color: 'var(--color-cool-gray)' }}>
          <Loader2 className="w-5 h-5 animate-spin" /> Analyzing…
        </div>
      ) : !message ? (
        <div className="card text-center py-16">
          <Brain className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--color-cool-gray)' }} />
          <p style={{ color: 'var(--color-cool-gray)' }}>No analyzed messages yet. Upload a voice message to see AI intelligence.</p>
        </div>
      ) : (
        <>
          {/* Message header */}
          <div className="card">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl"
                  style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
                  {(message.sender_name || '?').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>{message.sender_name || message.sender_phone || 'Unknown'}</h2>
                  <p style={{ color: 'var(--color-cool-gray)' }}>
                    {message.created_at ? new Date(message.created_at).toLocaleString() : ''}
                    {message.audio_duration ? ` · ${Math.floor(message.audio_duration / 60)}:${String(message.audio_duration % 60).padStart(2, '0')}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="badge uppercase" style={{ background: pri.bg, color: pri.color }}>{message.priority}</span>
                {message.processing_status === 'completed' ? (
                  <span className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#6EE7B7' }}>AI Analyzed</span>
                ) : (
                  <span className="badge" style={{ background: 'rgba(255,138,50,0.15)', color: '#FDBA74' }}>{message.processing_status}</span>
                )}
              </div>
            </div>

            {/* Transcription */}
            {message.transcription?.text && (
              <div className="mt-5 p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Mic className="w-4 h-4" style={{ color: 'var(--color-soft-cyan)' }} />
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>
                    Transcription
                  </span>
                  <span className="text-xs ml-auto" style={{ color: 'var(--color-cool-gray)' }}>
                    {message.transcription.language} · {Math.round((message.transcription.confidence || 0) * 100)}% · {message.transcription.engine}
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-cool-gray)' }}>"{message.transcription.text}"</p>
              </div>
            )}
          </div>

          {/* Resurrection Score */}
          {score && (
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(255,138,50,0.1), rgba(168,85,247,0.1))', border: '1px solid rgba(255,138,50,0.3)' }}>
              <div className="flex items-center gap-6 flex-wrap">
                <div className="relative w-24 h-24 flex-shrink-0">
                  <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1a0f2e" strokeWidth="2.5" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#resgrad)" strokeWidth="2.5"
                      strokeDasharray={`${score.total} 100`} strokeLinecap="round" />
                    <defs>
                      <linearGradient id="resgrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FF8A32" /><stop offset="100%" stopColor="#A855F7" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold" style={{ color: 'var(--color-electric-orange)' }}>{score.total}</span>
                  </div>
                </div>
                <div className="flex-1 min-w-[220px]">
                  <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>Resurrection Score</h3>
                  <p className="text-xs mb-3" style={{ color: 'var(--color-cool-gray)' }}>
                    Completeness score based on how much intelligence was extracted — not an accuracy measure.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {score.parts.map(p => (
                      <div key={p.label} className="text-xs">
                        <div className="flex justify-between mb-0.5">
                          <span style={{ color: 'var(--color-cool-gray)' }}>{p.label}</span>
                          <span style={{ color: 'var(--color-warm-ivory)' }}>{p.score}/{p.max}</span>
                        </div>
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
                          <div className="h-full rounded-full" style={{ width: `${(p.score / p.max) * 100}%`, background: 'linear-gradient(to right, #FF8A32, #A855F7)' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 p-1 rounded-xl" style={{ background: 'var(--glass-dark-bg)', border: '1px solid var(--glass-border)' }}>
            {(['analysis', 'entities', 'tasks', 'response'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className="flex-1 py-2.5 rounded-lg font-medium text-sm capitalize transition-all duration-200"
                style={tab === t ? { background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' } : { color: 'var(--color-cool-gray)' }}>
                {t}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {tab === 'analysis' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4" style={{ color: 'var(--color-neon-violet)' }} />
                  <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>AI Summary</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-cool-gray)' }}>{a?.summary || message.summary || 'No summary available'}</p>
                {a?.quality_issues?.length ? (
                  <div className="mt-3 pt-3 border-t text-xs space-y-1" style={{ borderColor: 'var(--glass-border)', color: '#FDBA74' }}>
                    {a.quality_issues.map((q, i) => <div key={i}>⚠ {q}</div>)}
                  </div>
                ) : null}
              </div>

              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-4 h-4" style={{ color: 'var(--color-soft-cyan)' }} />
                  <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Intent Detection</span>
                </div>
                <p className="text-lg font-bold mb-2 capitalize" style={{ color: 'var(--color-soft-cyan)' }}>{(a?.primary_intent || message.ai_intent || 'unknown').replace(/_/g, ' ')}</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
                    <div className="h-full rounded-full" style={{ width: `${(a?.intent_confidence || message.ai_confidence || 0) * 100}%`, background: confidenceColor((a?.intent_confidence || 0) * 100) }} />
                  </div>
                  <span className="text-sm font-bold" style={{ color: confidenceColor((a?.intent_confidence || 0) * 100) }}>{Math.round((a?.intent_confidence || 0) * 100)}%</span>
                </div>
              </div>

              <div className="card md:col-span-2">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4" style={{ color: 'var(--color-electric-orange)' }} />
                  <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Priority Classification</span>
                  <span className="ml-auto badge uppercase" style={{ background: pri.bg, color: pri.color }}>{message.priority}</span>
                  {a?.priority_confidence != null && (
                    <span className="text-sm font-bold" style={{ color: confidenceColor(a.priority_confidence * 100) }}>{Math.round(a.priority_confidence * 100)}% confident</span>
                  )}
                </div>
                {a?.priority_reasons?.length ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {a.priority_reasons.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-cool-gray)' }}>
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--color-electric-orange)' }} />
                        {r}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>No priority reasons recorded.</p>
                )}
              </div>

              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4" style={{ color: 'var(--color-warning, #FBBF24)' }} />
                  <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Dates & Deadlines</span>
                </div>
                {a?.mentioned_dates?.length ? a.mentioned_dates.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 py-1.5 text-sm" style={{ color: 'var(--color-cool-gray)' }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#FBBF24' }} />
                    {d}
                  </div>
                )) : <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>None detected</p>}
              </div>

              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="w-4 h-4" style={{ color: '#FB7185' }} />
                  <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Sentiment</span>
                </div>
                <p className="text-lg font-bold mb-1 capitalize" style={{ color: '#FB7185' }}>{a?.sentiment || message.ai_sentiment || 'unknown'}</p>
                {a?.emotion && <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Emotion: {a.emotion}</p>}
                {a?.sentiment_score != null && (
                  <div className="mt-3">
                    <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
                      <div className="absolute top-0 bottom-0 w-1 rounded-full bg-white" style={{ left: `${((a.sentiment_score + 1) / 2) * 100}%` }} />
                    </div>
                    <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>
                      <span>Positive</span><span>Negative</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'entities' && (
            <div className="card space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Extracted Entities</h3>
              </div>
              {a?.named_entities?.length ? (
                a.named_entities.map((e: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold"
                      style={{ background: 'rgba(168,85,247,0.2)', color: '#C084FC' }}>{String(e.name || e).charAt(0).toUpperCase()}</div>
                    <div>
                      <div style={{ color: 'var(--color-warm-ivory)' }}>{e.name || String(e)}</div>
                      {e.type && <div className="text-xs capitalize" style={{ color: 'var(--color-cool-gray)' }}>{e.type}</div>}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>No entities extracted.</p>
              )}
              {a?.key_phrases?.length ? (
                <div className="pt-3 border-t" style={{ borderColor: 'var(--glass-border)' }}>
                  <div className="text-sm font-semibold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Key Phrases</div>
                  <div className="flex flex-wrap gap-2">
                    {a.key_phrases.map((p: string, i: number) => (
                      <span key={i} className="text-xs px-3 py-1 rounded-full" style={{ background: 'var(--glass-bg)', color: 'var(--color-cool-gray)', border: '1px solid var(--glass-border)' }}>{p}</span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {tab === 'tasks' && (
            <div className="card space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <CheckSquare className="w-5 h-5" style={{ color: 'var(--color-success, #10B981)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Extracted Tasks</h3>
              </div>
              {message.tasks?.length ? message.tasks.map((t: any) => (
                <div key={t.id} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <div className="w-6 h-6 rounded-full border-2 flex-shrink-0" style={{ borderColor: t.status === 'done' ? '#10B981' : 'var(--color-neon-violet)' }} />
                  <div className="flex-1">
                    <div style={{ color: 'var(--color-warm-ivory)' }}>{t.title}</div>
                    <div className="text-xs capitalize" style={{ color: 'var(--color-cool-gray)' }}>{t.priority} · {t.status}</div>
                  </div>
                </div>
              )) : (
                <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>No tasks extracted from this message.</p>
              )}
            </div>
          )}

          {tab === 'response' && (
            <div className="card space-y-4">
              <h3 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Suggested Response</h3>
              <div className="p-4 rounded-xl italic" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-cool-gray)' }}>
                "{a?.suggested_response || 'No suggested response generated.'}"
              </div>
              {a?.response_tone && <p className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>Tone: {a.response_tone}</p>}
              <a href="/app/response"
                className="block w-full py-3 rounded-xl font-semibold text-center transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
                Open in Response Studio
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AIIntelligence;
