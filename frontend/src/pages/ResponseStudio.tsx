import React, { useState } from 'react';
import { MessageSquare, RefreshCw, Copy, Volume2, Check } from 'lucide-react';

const TONES = ['Professional', 'Friendly', 'Formal', 'Casual', 'Empathetic', 'Confident'];
const LANGS  = ['English', 'Hindi', 'Spanish', 'French', 'German', 'Japanese'];

const RESPONSES: Record<string, string> = {
  Professional: "Hi Sarah, I've received your message regarding the contract. I'm reviewing the terms we finalized last Thursday and will ensure everything is in order for your signature before end of day. I'll contact you at extension 4421 within the next hour. Best regards.",
  Friendly: "Hey Sarah! Got your message — don't worry, I'm on it! Pulling up the contract from our Thursday meeting right now. I'll give you a call back at ext. 4421 soon. We've totally got this sorted before your board meeting! 😊",
  Formal: "Dear Ms. Johnson, I acknowledge receipt of your voicemail regarding the pending contractual agreement. I am currently reviewing the terms established during our meeting of last Thursday. I shall contact you at extension 4421 prior to the close of business today.",
  Casual: "Hey Sarah, got your voicemail! Looking at the contract now. I'll call you back at 4421 soon — we'll get it sorted before your meeting tomorrow. No worries!",
  Empathetic: "Hi Sarah, I completely understand the urgency with your board meeting tomorrow. I want to make sure you're not stressed about this. I'm reviewing the contract right now and will call you back at ext. 4421 as soon as possible so we can get everything signed tonight.",
  Confident: "Sarah, your message received. I'm reviewing the Thursday contract now — this will be signed and ready before EOD. Calling you back at 4421 within the hour. Consider it handled.",
};

const ResponseStudio: React.FC = () => {
  const [tone, setTone]   = useState('Professional');
  const [lang, setLang]   = useState('English');
  const [text, setText]   = useState(RESPONSES['Professional']);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);

  const generate = () => {
    setGenerating(true);
    setTimeout(() => { setText(RESPONSES[tone] || RESPONSES['Professional']); setGenerating(false); }, 1200);
  };

  const copy = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Response Studio</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Craft perfect AI-powered replies to voice messages</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Context panel */}
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--color-warm-ivory)' }}>Message Context</h3>
          <div className="p-3 rounded-xl mb-4" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
            <div className="font-semibold text-sm mb-1" style={{ color: 'var(--color-warm-ivory)' }}>Sarah Johnson — TechVentures</div>
            <div className="text-xs mb-2" style={{ color: 'var(--color-cool-gray)' }}>Today 11:30 AM · 1:15</div>
            <p className="text-xs leading-relaxed italic" style={{ color: 'var(--color-cool-gray)' }}>
              "This is urgent. We need a decision on the contract by end of day today…"
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Priority</span><span className="font-semibold" style={{ color: '#FCA5A5' }}>CRITICAL</span></div>
            <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Intent</span><span style={{ color: 'var(--color-warm-ivory)' }}>Urgent Contract</span></div>
            <div className="flex justify-between"><span style={{ color: 'var(--color-cool-gray)' }}>Sentiment</span><span style={{ color: 'var(--color-warm-ivory)' }}>Stressed</span></div>
          </div>

          {/* Voice personality config */}
          <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--glass-border)' }}>
            <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-warm-ivory)' }}>Voice Personality</h4>
            <div className="space-y-3">
              <div>
                <label className="text-xs mb-1 block" style={{ color: 'var(--color-cool-gray)' }}>Tone</label>
                <div className="grid grid-cols-2 gap-1">
                  {TONES.map(t => (
                    <button key={t} onClick={() => setTone(t)}
                      className="py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                      style={tone === t ? { background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' } : { background: 'var(--glass-bg)', color: 'var(--color-cool-gray)', border: '1px solid var(--glass-border)' }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: 'var(--color-cool-gray)' }}>Language</label>
                <select value={lang} onChange={e => setLang(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm appearance-none"
                  style={{ background: 'var(--color-midnight-plum)', border: '1px solid var(--glass-border)', color: 'var(--color-warm-ivory)' }}>
                  {LANGS.map(l => <option key={l}>{l}</option>)}
                </select>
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
                <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Generated Response</span>
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,138,50,0.15)', color: 'var(--color-electric-orange)' }}>{tone}</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={copy} className="p-2 rounded-lg transition-all duration-200 hover:scale-110"
                  style={{ background: 'var(--glass-bg)', color: copied ? '#10B981' : 'var(--color-cool-gray)' }}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
                <button className="p-2 rounded-lg transition-all duration-200 hover:scale-110"
                  style={{ background: 'var(--glass-bg)', color: 'var(--color-cool-gray)' }}>
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {generating ? (
              <div className="space-y-2 animate-pulse">
                {[80,100,70,60].map((w,i) => (
                  <div key={i} className="h-4 rounded" style={{ width: `${w}%`, background: 'var(--glass-bg)' }} />
                ))}
              </div>
            ) : (
              <textarea value={text} onChange={e => setText(e.target.value)} rows={7}
                className="w-full bg-transparent border-none outline-none resize-none text-sm leading-relaxed"
                style={{ color: 'var(--color-warm-ivory)' }} />
            )}

            <div className="flex justify-between items-center mt-4 pt-4 border-t" style={{ borderColor: 'var(--glass-border)' }}>
              <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{text.length} characters</span>
              <div className="flex gap-2">
                <button onClick={generate}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105"
                  style={{ background: 'var(--glass-bg)', color: 'var(--color-neon-violet)', border: '1px solid var(--color-neon-violet)' }}>
                  <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} /> Regenerate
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
            ℹ️ Responses are for your use only. No messages are sent automatically.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResponseStudio;
