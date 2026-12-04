import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, RefreshCw, Copy, Volume2, Check, Loader2, ChevronDown } from 'lucide-react';
import { api, VoiceMessage, GeneratedReply } from '../services/api';

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'empathetic', label: 'Empathetic' },
  { id: 'formal', label: 'Formal' },
  { id: 'casual', label: 'Casual' },
];
const LANGS = ['en', 'hi', 'es', 'fr', 'de', 'ja'];
const LANG_LABELS: Record<string, string> = { en: 'English', hi: 'Hindi', es: 'Spanish', fr: 'French', de: 'German', ja: 'Japanese' };

const priorityColor = (p: string) =>
  p === 'critical' ? '#FCA5A5' : p === 'high' ? '#FDBA74' : p === 'normal' ? '#93C5FD' : '#9CA3AF';

const ResponseStudio: React.FC = () => {
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [messageId, setMessageId] = useState<string>('');
  const [message, setMessage] = useState<VoiceMessage | null>(null);
  const [reply, setReply] = useState<GeneratedReply | null>(null);
  const [text, setText] = useState('');
  const [edited, setEdited] = useState(false);
  const [tone, setTone] = useState('professional');
  const [lang, setLang] = useState('en');
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  // Load messages
  useEffect(() => {
    (async () => {
      try {
        const res = await api.listMessages({ page_size: 50 });
        const processed = res.messages.filter(m => m.analysis || m.transcription);
        setMessages(processed.length ? processed : res.messages);
        if (processed.length) setMessageId(processed[0].id);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoadingMsgs(false);
      }
    })();
  }, []);

  // Load selected message + its latest reply
  useEffect(() => {
    if (!messageId) return;
    (async () => {
      try {
        const [msg, replies] = await Promise.all([
          api.getMessage(messageId),
          api.listReplies(messageId),
        ]);
        setMessage(msg);
        const latest = replies.replies?.[0];
        setReply(latest || null);
        setText(latest?.reply_text || msg.analysis?.suggested_response || '');
        setEdited(false);
        setError(null);
      } catch (e: any) {
        setError(e.message);
      }
    })();
  }, [messageId]);

  const generate = useCallback(async () => {
    if (!messageId) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await api.generateReply(messageId, tone, lang);
      setReply(res.reply);
      setText(res.reply.reply_text);
      setEdited(false);
    } catch (e: any) {
      setError(e.message || 'Reply generation failed');
    } finally {
      setGenerating(false);
    }
  }, [messageId, tone, lang]);

  const saveEdit = async () => {
    if (!reply || !edited) return;
    try {
      await api.updateReply(reply.id, { reply_text: text });
      setReply({ ...reply, reply_text: text, was_edited: true });
      setEdited(false);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const copy = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const speak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    const utter = new SpeechSynthesisUtterance(text);
    if (lang !== 'en') utter.lang = lang;
    utter.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const analysis = message?.analysis;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Response Studio</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Generate and edit AI-powered replies to voice messages</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>{error}</div>
      )}

      {loadingMsgs ? (
        <div className="flex items-center justify-center py-20 gap-2" style={{ color: 'var(--color-cool-gray)' }}>
          <Loader2 className="w-5 h-5 animate-spin" /> Loading messages…
        </div>
      ) : messages.length === 0 ? (
        <div className="card text-center py-16">
          <MessageSquare className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--color-cool-gray)' }} />
          <p style={{ color: 'var(--color-cool-gray)' }}>No processed messages yet. Record or upload a voice message first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Context panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Message</h3>
                <div className="relative">
                  <select value={messageId} onChange={e => setMessageId(e.target.value)}
                    className="text-xs pl-2 pr-7 py-1.5 rounded-lg max-w-[180px] appearance-none"
                    style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-warm-ivory)' }}>
                    {loadingMsgs && <option value="">Loading…</option>}
                    {!loadingMsgs && messages.length === 0 && <option value="">No messages</option>}
                    {messages.map(m => (
                      <option key={m.id} value={m.id}>
                        {(m.sender_name || m.sender_phone || 'Unknown').slice(0, 25)} — {m.created_at ? new Date(m.created_at).toLocaleDateString() : ''}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-cool-gray)' }} />
                </div>
              </div>

              {message && (
                <>
                  <div className="p-3 rounded-xl mb-4" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                    <div className="font-semibold text-sm mb-1" style={{ color: 'var(--color-warm-ivory)' }}>
                      {message.sender_name || message.sender_phone || 'Unknown sender'}
                    </div>
                    <div className="text-xs mb-2" style={{ color: 'var(--color-cool-gray)' }}>
                      {message.created_at ? new Date(message.created_at).toLocaleString() : ''}
                      {message.audio_duration ? ` · ${Math.floor(message.audio_duration / 60)}:${String(message.audio_duration % 60).padStart(2, '0')}` : ''}
                    </div>
                    <p className="text-xs leading-relaxed italic line-clamp-4" style={{ color: 'var(--color-cool-gray)' }}>
                      "{message.transcription?.text || message.summary || 'No transcription'}"
                    </p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Priority</span>
                      <span className="font-semibold uppercase" style={{ color: priorityColor(message.priority) }}>{message.priority}</span></div>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Intent</span>
                      <span style={{ color: 'var(--color-warm-ivory)' }}>{analysis?.primary_intent || message.ai_intent || '—'}</span></div>
                    <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Sentiment</span>
                      <span style={{ color: 'var(--color-warm-ivory)' }}>{analysis?.sentiment || message.ai_sentiment || '—'}</span></div>
                  </div>
                </>
              )}

              {/* Voice personality config */}
              <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--glass-border)' }}>
                <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-warm-ivory)' }}>Voice Personality</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs mb-1 block" style={{ color: 'var(--color-cool-gray)' }}>Tone</label>
                    <div className="grid grid-cols-2 gap-1">
                      {TONES.map(t => (
                        <button key={t.id} onClick={() => setTone(t.id)}
                          className="py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                          style={tone === t.id ? { background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' } : { background: 'var(--glass-bg)', color: 'var(--color-cool-gray)', border: '1px solid var(--glass-border)' }}>
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs mb-1 block" style={{ color: 'var(--color-cool-gray)' }}>Language</label>
                    <div className="relative">
                      <select value={lang} onChange={e => setLang(e.target.value)}
                        className="w-full px-3 py-2 pr-8 rounded-lg text-sm appearance-none"
                        style={{ background: 'var(--color-midnight-plum)', border: '1px solid var(--glass-border)', color: 'var(--color-warm-ivory)' }}>
                        {LANGS.map(l => <option key={l} value={l}>{LANG_LABELS[l]}</option>)}
                      </select>
                      <ChevronDown className="w-4 h-4 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-cool-gray)' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Editor */}
          <div className="lg:col-span-3 space-y-4">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
                  <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Response</span>
                  {reply && (
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,138,50,0.15)', color: 'var(--color-electric-orange)' }}>
                      {reply.tone}{reply.was_edited ? ' · edited' : ''}
                    </span>
                  )}
                  {reply?.generation_model && (
                    <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>· {reply.generation_model}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={copy} className="p-2 rounded-lg transition-all duration-200 hover:scale-110"
                    style={{ background: 'var(--glass-bg)', color: copied ? '#10B981' : 'var(--color-cool-gray)' }}>
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button onClick={speak} className="p-2 rounded-lg transition-all duration-200 hover:scale-110"
                    style={{ background: 'var(--glass-bg)', color: speaking ? 'var(--color-electric-orange)' : 'var(--color-cool-gray)' }}>
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {generating ? (
                <div className="space-y-2 animate-pulse">
                  {[80, 100, 70, 60].map((w, i) => (
                    <div key={i} className="h-4 rounded" style={{ width: `${w}%`, background: 'var(--glass-bg)' }} />
                  ))}
                </div>
              ) : (
                <textarea value={text} onChange={e => { setText(e.target.value); setEdited(true); }} rows={7}
                  placeholder="Select a message and generate a reply…"
                  className="w-full bg-transparent border-none outline-none resize-none text-sm leading-relaxed"
                  style={{ color: 'var(--color-warm-ivory)' }} />
              )}

              <div className="flex justify-between items-center mt-4 pt-4 border-t flex-wrap gap-2" style={{ borderColor: 'var(--glass-border)' }}>
                <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{text.length} characters</span>
                <div className="flex gap-2">
                  {edited && reply && (
                    <button onClick={saveEdit}
                      className="px-4 py-2 rounded-lg text-sm font-medium"
                      style={{ background: 'var(--glass-bg)', color: '#6EE7B7', border: '1px solid rgba(16,185,129,0.4)' }}>
                      Save Edit
                    </button>
                  )}
                  <button onClick={generate} disabled={generating || !messageId}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50"
                    style={{ background: 'var(--glass-bg)', color: 'var(--color-neon-violet)', border: '1px solid var(--color-neon-violet)' }}>
                    {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />} {reply ? 'Regenerate' : 'Generate'}
                  </button>
                  <button onClick={copy}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5"
                    style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
                    {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Response</>}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#93C5FD' }}>
              ℹ️ Responses are for your use only. No messages are sent automatically. Voice preview uses your browser's speech synthesis.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResponseStudio;
