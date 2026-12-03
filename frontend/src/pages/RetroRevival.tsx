import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Radio, Volume2 } from 'lucide-react';

const MESSAGES = [
  { id: 1, from: 'John Smith',    num: '+1 (555) 234-7890', dur: '0:42', msg: 'Hey, calling about the proposal…' },
  { id: 2, from: 'Sarah Johnson', num: '+1 (555) 891-2345', dur: '1:15', msg: 'This is urgent, need a decision…' },
  { id: 3, from: 'Mike Chen',     num: '+1 (555) 456-7812', dur: '0:33', msg: 'Question about enterprise pricing…' },
  { id: 4, from: 'Lisa Park',     num: '+1 (555) 678-9023', dur: '2:01', msg: 'Quick project update, mockups ready…' },
  { id: 5, from: 'Tom Baker',     num: '+1 (555) 345-6789', dur: '0:55', msg: 'Please call back about Q4 audit…' },
  { id: 6, from: 'Unknown',       num: 'Unknown', dur: '0:18', msg: 'No message left…' },
  { id: 7, from: 'David Lee',     num: '+1 (555) 234-5671', dur: '1:32', msg: 'Following up on partnership…' },
  { id: 8, from: 'Emma Wilson',   num: '+1 (555) 789-0123', dur: '0:47', msg: 'Confirming our meeting tomorrow…' },
];

const RetroRevival: React.FC = () => {
  const [current, setCurrent]   = useState(0);
  const [playing, setPlaying]   = useState(false);
  const [displayNum, setDisplayNum] = useState(0);
  const [tapeAngle, setTapeAngle]   = useState(0);
  const [blink, setBlink]           = useState(true);
  const [bars, setBars]             = useState<number[]>(Array(16).fill(2));
  const [volume, setVolume]         = useState(75);
  const tapeRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Count up display
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => { if (n < MESSAGES.length) { n++; setDisplayNum(n); } else clearInterval(t); }, 150);
    return () => clearInterval(t);
  }, []);

  // Blink
  useEffect(() => { const t = setInterval(() => setBlink(b => !b), 700); return () => clearInterval(t); }, []);

  // Tape spin + waveform
  useEffect(() => {
    if (playing) {
      tapeRef.current = setInterval(() => {
        setTapeAngle(a => a + 8);
        setBars(Array(16).fill(0).map(() => Math.random() * 20 + 3));
      }, 50);
    } else {
      if (tapeRef.current) clearInterval(tapeRef.current);
      setBars(Array(16).fill(2));
    }
    return () => { if (tapeRef.current) clearInterval(tapeRef.current); };
  }, [playing]);

  const prev = () => setCurrent(c => Math.max(0, c - 1));
  const next = () => setCurrent(c => Math.min(MESSAGES.length - 1, c + 1));
  const msg  = MESSAGES[current];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Retro Revival Mode</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Experience EchoRevive AI through the classic answering machine</p>
      </div>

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
              <div className="text-xs mb-1" style={{ color: '#4a3020' }}>NEW MESSAGES</div>
              <div className="text-5xl font-bold tabular-nums"
                style={{ color: '#ff8822', textShadow: '0 0 15px #ff8822, 0 0 30px rgba(255,136,34,0.3)', fontFamily: '"Courier New", monospace' }}>
                {String(displayNum).padStart(2, '0')}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs mb-1" style={{ color: '#4a3020' }}>MSG</div>
              <div className="text-2xl font-bold" style={{ color: '#ff8822', textShadow: '0 0 10px #ff8822' }}>
                {String(current + 1).padStart(2, '0')}/{String(MESSAGES.length).padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Caller info */}
          <div className="p-3 rounded-lg mb-3" style={{ background: 'rgba(255,136,34,0.05)', border: '1px solid rgba(255,136,34,0.15)' }}>
            <div className="text-xs mb-1" style={{ color: '#4a3020' }}>CALLER ID</div>
            <div className="text-sm font-bold mb-0.5" style={{ color: '#ffd090' }}>{msg.from}</div>
            <div className="text-xs" style={{ color: '#8a6040' }}>{msg.num}</div>
          </div>

          {/* Tape cassette visual */}
          <div className="flex items-center justify-center gap-6 my-3">
            <svg width="60" height="40" viewBox="0 0 60 40">
              <rect x="5" y="8" width="50" height="28" rx="4" fill="#1a0d0d" stroke="#4a2a1a" strokeWidth="1.5" />
              <circle cx="20" cy="22" r="8" fill="#0d0808" stroke="#6a4020" strokeWidth="1" />
              <circle cx="40" cy="22" r="8" fill="#0d0808" stroke="#6a4020" strokeWidth="1" />
              <circle cx="20" cy="22" r="3" fill="#2a1a0d" />
              <circle cx="40" cy="22" r="3" fill="#2a1a0d" />
              {playing && [0,1,2,3,4,5].map(i => (
                <line key={i} x1="20" y1="22" x2={20 + 6 * Math.cos((tapeAngle + i * 60) * Math.PI / 180)}
                  y2={22 + 6 * Math.sin((tapeAngle + i * 60) * Math.PI / 180)} stroke="#ff8822" strokeWidth="0.8" opacity="0.6" />
              ))}
              {playing && [0,1,2,3,4,5].map(i => (
                <line key={i} x1="40" y1="22" x2={40 + 6 * Math.cos((tapeAngle + i * 60) * Math.PI / 180)}
                  y2={22 + 6 * Math.sin((tapeAngle + i * 60) * Math.PI / 180)} stroke="#ff8822" strokeWidth="0.8" opacity="0.6" />
              ))}
              <rect x="27" y="30" width="6" height="4" rx="1" fill="#4a2a1a" />
            </svg>

            {/* Waveform */}
            <div className="flex items-end gap-0.5" style={{ height: '30px' }}>
              {bars.map((h, i) => (
                <div key={i} className="rounded-sm" style={{ width: '5px', height: `${h}px`, background: playing ? `linear-gradient(to top, #ff8822, #ffcc88)` : '#2a1a0a', transition: playing ? 'height 0.05s ease' : 'height 0.5s ease' }} />
              ))}
            </div>
          </div>

          {/* Message text */}
          <div className="text-xs font-mono" style={{ color: '#8a6040' }}>
            <span style={{ color: '#4a3020' }}>MSG: </span>
            <span>"{msg.msg}"</span>
          </div>

          {/* Duration progress */}
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1" style={{ color: '#4a3020' }}>
              <span>00:00</span><span>{msg.dur}</span>
            </div>
            <div className="h-1 rounded-full overflow-hidden" style={{ background: '#1a0d0d' }}>
              <div className="h-full rounded-full transition-all duration-200"
                style={{ width: playing ? '30%' : '0%', background: 'linear-gradient(to right, #ff8822, #ffcc44)' }} />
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
            { icon: SkipBack, action: prev, label: 'REW', small: true },
            { icon: playing ? Pause : Play, action: () => setPlaying(!playing), label: playing ? 'PAUSE' : 'PLAY', small: false },
            { icon: SkipForward, action: next, label: 'FWD', small: true },
          ].map((btn, i) => (
            <button key={i} onClick={btn.action}
              className={`${btn.small ? 'w-14 h-10' : 'w-20 h-14'} rounded-xl flex flex-col items-center justify-center gap-1 font-mono text-xs font-bold transition-all duration-150 active:scale-95`}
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
          <div className="w-2 h-2 rounded-full" style={{ background: '#EF4444', opacity: blink ? 1 : 0.2, transition: 'opacity 0.3s', boxShadow: blink ? '0 0 6px #EF4444' : 'none' }} />
          <span className="text-xs font-mono tracking-widest" style={{ color: '#4a3020' }}>
            {playing ? 'PLAYING' : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* Message list */}
      <div className="card">
        <h3 className="font-bold mb-4" style={{ color: 'var(--color-warm-ivory)' }}>All Messages</h3>
        <div className="space-y-2">
          {MESSAGES.map((m, i) => (
            <button key={m.id} onClick={() => { setCurrent(i); setPlaying(false); }}
              className="w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left"
              style={{ background: current === i ? 'rgba(255,138,50,0.15)' : 'var(--glass-bg)', border: `1px solid ${current === i ? 'var(--color-electric-orange)' : 'var(--glass-border)'}` }}>
              <span className="font-mono text-sm w-6 text-right flex-shrink-0" style={{ color: 'var(--color-electric-orange)' }}>{String(i+1).padStart(2,'0')}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium" style={{ color: 'var(--color-warm-ivory)' }}>{m.from}</div>
                <div className="text-xs truncate" style={{ color: 'var(--color-cool-gray)' }}>{m.msg}</div>
              </div>
              <span className="text-xs font-mono flex-shrink-0" style={{ color: 'var(--color-cool-gray)' }}>{m.dur}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RetroRevival;
