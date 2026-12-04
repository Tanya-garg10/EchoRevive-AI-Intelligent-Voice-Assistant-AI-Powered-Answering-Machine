import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Radio, Volume2, Loader2 } from 'lucide-react';
import { api, VoiceMessage } from '../services/api';

const fmtDur = (secs?: number | null) => {
  if (!secs) return '0:00';
  return `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
};

const RetroRevival: React.FC = () => {
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [blink, setBlink] = useState(true);
  const [bars, setBars] = useState<number[]>(Array(16).fill(2));
  const [volume, setVolume] = useState(75);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.listMessages({ page_size: 50 });
        setMessages(res.messages);
        if (res.messages.length === 0) setError('No voice messages yet — record one in Recording Studio.');
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const msg: VoiceMessage | undefined = messages[current];

  // Blink LED
  useEffect(() => { const t = setInterval(() => setBlink(b => !b), 700); return () => clearInterval(t); }, []);

  // Waveform animation while playing
  useEffect(() => {
    if (playing) {
      animRef.current = setInterval(() => {
        setBars(Array(16).fill(0).map(() => Math.random() * 20 + 3));
      }, 80);
    } else {
      if (animRef.current) clearInterval(animRef.current);
      setBars(Array(16).fill(2));
    }
    return () => { if (animRef.current) clearInterval(animRef.current); };
  }, [playing]);

  // Keep audio element in sync with selection
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !msg?.audio_url || msg.audio_available === false) return;
    audio.src = api.audioUrl(msg.audio_url);
    audio.volume = volume / 100;
    setPlaying(false);
    setAudioError(false);
  }, [current, msg?.audio_url]);

  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume / 100; }, [volume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !msg?.audio_url || msg.audio_available === false) { setAudioError(true); return; }
    if (playing) { audio.pause(); setPlaying(false); }
    else { audio.play().then(() => setPlaying(true)).catch(() => setAudioError(true)); }
  };

  const select = (i: number) => {
    setCurrent(i);
    // autoplay next selection
    setTimeout(() => {
      const audio = audioRef.current;
      if (audio && messages[i]?.audio_url && messages[i].audio_available !== false) {
        audio.src = api.audioUrl(messages[i].audio_url!);
        audio.play().then(() => setPlaying(true)).catch(() => {});
      }
    }, 50);
  };

  const prev = () => { if (current > 0) select(current - 1); };
  const next = () => { if (current < messages.length - 1) select(current + 1); };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Retro Revival Mode</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Experience EchoRevive AI through the classic answering machine</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20" style={{ color: 'var(--color-cool-gray)' }}>
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : error && messages.length === 0 ? (
        <div className="card text-center py-16">
          <Radio className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--color-cool-gray)' }} />
          <p style={{ color: 'var(--color-cool-gray)' }}>{error}</p>
        </div>
      ) : (
        <>
          {/* The machine */}
          <div className="relative mx-auto"
            style={{
              background: 'linear-gradient(145deg, #2a1a1a 0%, #1a0d0d 50%, #0d0808 100%)',
              borderRadius: '24px',
              border: '3px solid #4a2a1a',
              boxShadow: '0 20px 60px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,200,100,0.1), 0 0 40px rgba(255,138,50,0.1)',
              padding: '28px',
            }}>

            {/* Brand bar */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-xs font-mono font-bold tracking-[0.3em]" style={{ color: '#c8a060' }}>ECHO-REVIVE</div>
                <div className="text-xs font-mono" style={{ color: '#6a5040' }}>INTELLIGENT ANSWERING SYSTEM · MODEL AI-X1</div>
              </div>
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4" style={{ color: '#c8a060' }} />
                <div className="w-3 h-3 rounded-full" style={{ background: '#10B981', boxShadow: '0 0 8px #10B981', opacity: blink ? 1 : 0.3, transition: 'opacity 0.3s' }} />
              </div>
            </div>

            {/* Main display */}
            <div className="p-4 rounded-xl mb-5 font-mono"
              style={{ background: '#050302', border: '2px solid #2a1a0a', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.9)' }}>

              {/* Top row: counter + status */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-xs mb-1" style={{ color: '#4a3020' }}>MESSAGES</div>
                  <div className="text-5xl font-bold tabular-nums"
                    style={{ color: '#ff8822', textShadow: '0 0 15px #ff8822, 0 0 30px rgba(255,136,34,0.3)', fontFamily: '"Courier New", monospace' }}>
                    {String(messages.length).padStart(2, '0')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs mb-1" style={{ color: '#4a3020' }}>MSG</div>
                  <div className="text-2xl font-bold" style={{ color: '#ff8822', textShadow: '0 0 10px #ff8822' }}>
                    {String(current + 1).padStart(2, '0')}/{String(messages.length).padStart(2, '0')}
                  </div>
                </div>
              </div>

              {/* Caller info */}
              {msg && (
                <div className="p-3 rounded-lg mb-3" style={{ background: 'rgba(255,136,34,0.05)', border: '1px solid rgba(255,136,34,0.15)' }}>
                  <div className="text-xs mb-1" style={{ color: '#4a3020' }}>CALLER ID</div>
                  <div className="text-sm font-bold mb-0.5" style={{ color: '#ffd090' }}>
                    {msg.sender_name || msg.sender_phone || 'Unknown'}
                  </div>
                  <div className="text-xs" style={{ color: '#8a6040' }}>{msg.sender_phone || ''}</div>
                  {msg.summary && (
                    <div className="text-xs mt-2 italic" style={{ color: '#8a6040' }}>"{msg.summary.slice(0, 90)}{msg.summary.length > 90 ? '…' : ''}"</div>
                  )}
                </div>
              )}

              {/* Tape cassette visual */}
              <div className="flex items-center justify-center gap-6 my-3">
                <svg width="60" height="40" viewBox="0 0 60 40">
                  <rect x="5" y="8" width="50" height="28" rx="4" fill="#1a0d0d" stroke="#4a2a1a" strokeWidth="1.5" />
                  <circle cx="20" cy="22" r="8" fill="#0d0808" stroke="#6a4020" strokeWidth="1" />
                  <circle cx="40" cy="22" r="8" fill="#0d0808" stroke="#6a4020" strokeWidth="1" />
                  <circle cx="20" cy="22" r="3" fill="#2a1a0d" />
                  <circle cx="40" cy="22" r="3" fill="#2a1a0d" />
                  {playing && [0,1,2,3,4,5].map(i => (
                    <line key={i} x1="20" y1="22" x2={20 + 6 * Math.cos((Date.now() / 30 + i * 60) * Math.PI / 180)}
                      y2={22 + 6 * Math.sin((Date.now() / 30 + i * 60) * Math.PI / 180)} stroke="#ff8822" strokeWidth="0.8" opacity="0.6" />
                  ))}
                  {playing && [0,1,2,3,4,5].map(i => (
                    <line key={i} x1="40" y1="22" x2={40 + 6 * Math.cos((Date.now() / 30 + i * 60) * Math.PI / 180)}
                      y2={22 + 6 * Math.sin((Date.now() / 30 + i * 60) * Math.PI / 180)} stroke="#ff8822" strokeWidth="0.8" opacity="0.6" />
                  ))}
                  <rect x="27" y="30" width="6" height="4" rx="1" fill="#4a2a1a" />
                </svg>

                {/* Waveform */}
                <div className="flex items-end gap-0.5" style={{ height: '30px' }}>
                  {bars.map((h, i) => (
                    <div key={i} className="rounded-sm" style={{ width: '5px', height: `${h}px`, background: playing ? `linear-gradient(to top, #ff8822, #ffcc88)` : '#2a1a0a', transition: playing ? 'height 0.08s ease' : 'height 0.5s ease' }} />
                  ))}
                </div>
              </div>

              {/* Message text */}
              {msg && (
                <div className="text-xs font-mono" style={{ color: '#8a6040' }}>
                  <span style={{ color: '#4a3020' }}>TRANSCRIPT: </span>
                  <span>"{(msg.transcription?.text || msg.summary || 'No transcription available').slice(0, 120)}{(msg.transcription?.text || msg.summary || '').length > 120 ? '…' : ''}"</span>
                </div>
              )}

              {/* Duration progress */}
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1" style={{ color: '#4a3020' }}>
                  <span>00:00</span><span>{fmtDur(msg?.audio_duration)}</span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: '#1a0d0d' }}>
                  <div className="h-full rounded-full transition-all duration-300"
                    style={{ width: playing ? '100%' : '0%', background: 'linear-gradient(to right, #ff8822, #ffcc44)' }} />
                </div>
              </div>
            </div>

            {/* Volume slider */}
            <div className="flex items-center gap-3 mb-5">
              <Volume2 className="w-4 h-4" style={{ color: '#8a6040' }} />
              <input type="range" min="0" max="100" value={volume} onChange={e => setVolume(+e.target.value)}
                className="flex-1 h-1 rounded-full appearance-none cursor-pointer"
                style={{ accentColor: '#ff8822', background: `linear-gradient(to right, #ff8822 ${volume}%, #2a1a0a ${volume}%)` }} />
              <span className="text-xs font-mono w-8 text-right" style={{ color: '#8a6040' }}>{volume}</span>
            </div>

            {/* Physical controls */}
            <div className="flex items-center justify-center gap-4">
              {[
                { icon: SkipBack, action: prev, label: 'REW', small: true, disabled: current === 0 },
                { icon: playing ? Pause : Play, action: togglePlay, label: playing ? 'PAUSE' : 'PLAY', small: false, disabled: !msg?.audio_url || msg?.audio_available === false },
                { icon: SkipForward, action: next, label: 'FWD', small: true, disabled: current >= messages.length - 1 },
              ].map((btn, i) => (
                <button key={i} onClick={btn.action} disabled={btn.disabled}
                  className={`${btn.small ? 'w-14 h-10' : 'w-20 h-14'} rounded-xl flex flex-col items-center justify-center gap-1 font-mono text-xs font-bold transition-all duration-150 active:scale-95 disabled:opacity-40`}
                  style={{
                    background: btn.small ? 'linear-gradient(145deg, #3a2010, #250f08)' : 'linear-gradient(145deg, #cc6b25, #ff8822)',
                    border: `2px solid ${btn.small ? '#6a4020' : '#ff8822'}`,
                    color: btn.small ? '#8a6040' : '#1a0d0d',
                    boxShadow: btn.small ? '2px 2px 5px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,200,100,0.1)' : '0 0 15px rgba(255,138,50,0.4), 2px 2px 5px rgba(0,0,0,0.6)',
                  }}>
                  <btn.icon className={btn.small ? 'w-4 h-4' : 'w-6 h-6'} />
                  <span style={{ fontSize: '8px', letterSpacing: '0.1em' }}>{btn.label}</span>
                </button>
              ))}
            </div>

            {/* Recording indicator */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="w-2 h-2 rounded-full" style={{ background: audioError ? '#EF4444' : '#10B981', opacity: blink ? 1 : 0.3, transition: 'opacity 0.3s', boxShadow: `0 0 6px ${audioError ? '#EF4444' : '#10B981'}` }} />
              <span className="text-xs font-mono tracking-widest" style={{ color: '#4a3020' }}>
                {audioError ? 'AUDIO ERROR' : playing ? 'PLAYING' : 'STANDBY'}
              </span>
            </div>
          </div>

          {/* Hidden audio element */}
          <audio ref={audioRef} onEnded={() => setPlaying(false)} onError={() => { setPlaying(false); setAudioError(true); }} />

          {/* Message list */}
          <div className="card">
            <h3 className="font-bold mb-4" style={{ color: 'var(--color-warm-ivory)' }}>All Messages ({messages.length})</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {messages.map((m, i) => (
                <button key={m.id} onClick={() => select(i)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left"
                  style={{ background: current === i ? 'rgba(255,138,50,0.15)' : 'var(--glass-bg)', border: `1px solid ${current === i ? 'var(--color-electric-orange)' : 'var(--glass-border)'}` }}>
                  <span className="font-mono text-sm w-6 text-right flex-shrink-0" style={{ color: 'var(--color-electric-orange)' }}>{String(i+1).padStart(2,'0')}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium" style={{ color: 'var(--color-warm-ivory)' }}>{m.sender_name || m.sender_phone || 'Unknown'}</div>
                    <div className="text-xs truncate" style={{ color: 'var(--color-cool-gray)' }}>{m.summary || m.title || '—'}</div>
                  </div>
                  <span className="text-xs font-mono flex-shrink-0" style={{ color: 'var(--color-cool-gray)' }}>{fmtDur(m.audio_duration)}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RetroRevival;
