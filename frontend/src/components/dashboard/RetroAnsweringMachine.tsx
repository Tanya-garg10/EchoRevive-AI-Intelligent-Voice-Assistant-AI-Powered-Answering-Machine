import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, Radio } from 'lucide-react';
import { api, VoiceMessage } from '../../services/api';

const fmtDur = (s?: number | null) =>
  s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';

const RetroAnsweringMachine: React.FC<{ messages: VoiceMessage[] }> = ({ messages }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [waveHeights, setWaveHeights] = useState<number[]>(Array(20).fill(2));
  const [blink, setBlink] = useState(true);
  const [audioError, setAudioError] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const totalMessages = messages.length;
  const current = messages[currentMessage];

  // Blink effect for recording indicator
  useEffect(() => {
    const timer = setInterval(() => setBlink((b) => !b), 800);
    return () => clearInterval(timer);
  }, []);

  // Waveform animation while playing
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setWaveHeights(Array(20).fill(0).map(() => Math.random() * 28 + 4));
      }, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setWaveHeights(Array(20).fill(2));
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  // Load audio when selection changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current?.audio_url || current.audio_available === false) return;
    audio.src = api.audioUrl(current.audio_url);
    setIsPlaying(false);
    setAudioError(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMessage, current?.audio_url]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !current?.audio_url || current.audio_available === false) { setAudioError(true); return; }
    if (isPlaying) { audio.pause(); setIsPlaying(false); }
    else { audio.play().then(() => setIsPlaying(true)).catch(() => setAudioError(true)); }
  };

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(messages.length - 1, idx));
    setCurrentMessage(clamped);
    setTimeout(() => {
      const audio = audioRef.current;
      if (audio && messages[clamped]?.audio_url && messages[clamped].audio_available !== false) {
        audio.src = api.audioUrl(messages[clamped].audio_url!);
        audio.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }, 60);
  };

  return (
    <div
      className="rounded-2xl overflow-hidden relative"
      style={{
        background: 'linear-gradient(145deg, #1a0f2e 0%, #0d0718 100%)',
        border: '2px solid #3D2060',
        boxShadow: '0 0 40px rgba(168, 85, 247, 0.15), inset 0 0 60px rgba(0,0,0,0.5)',
      }}
    >
      <audio ref={audioRef} onEnded={() => setIsPlaying(false)} onError={() => { setIsPlaying(false); setAudioError(true); }} />

      {/* Machine header */}
      <div
        className="px-6 pt-6 pb-3"
        style={{
          background: 'linear-gradient(135deg, #2a1545 0%, #1a0f2e 100%)',
          borderBottom: '1px solid #3D2060',
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4" style={{ color: 'var(--color-electric-orange)' }} />
            <span className="text-xs font-mono font-bold uppercase tracking-widest" style={{ color: 'var(--color-neon-violet)' }}>
              EchoRevive AI-X1
            </span>
          </div>
          <div className="w-3 h-3 rounded-full" style={{
            background: audioError ? 'var(--color-error)' : 'var(--color-success)',
            boxShadow: `0 0 8px ${audioError ? 'var(--color-error)' : 'var(--color-success)'}`,
            opacity: blink ? 1 : 0.4, transition: 'opacity 0.3s',
          }} />
        </div>
        <div className="text-xs font-mono" style={{ color: 'var(--color-cool-gray)' }}>
          INTELLIGENT ANSWERING SYSTEM
        </div>
      </div>

      {/* Digital display */}
      <div className="mx-6 mt-5 p-4 rounded-lg font-mono" style={{ background: '#0a0510', border: '1px solid #2a1545', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.8)' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs tracking-widest" style={{ color: '#6B5F7A' }}>MESSAGES</span>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold tabular-nums" style={{ color: 'var(--color-electric-orange)', textShadow: '0 0 10px var(--color-electric-orange)', fontFamily: '"JetBrains Mono", monospace' }}>
              {String(totalMessages).padStart(2, '0')}
            </span>
            <span className="text-xs" style={{ color: '#6B5F7A' }}>TOTAL</span>
          </div>
        </div>

        <div className="p-3 rounded-md mb-3" style={{ background: 'rgba(168, 85, 247, 0.08)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-soft-cyan)' }}>
              MSG {String(currentMessage + 1).padStart(2, '0')} / {String(totalMessages).padStart(2, '0')}
            </span>
            {current && (
              <span className="text-xs font-bold px-2 py-0.5 rounded uppercase" style={{
                background: current.priority === 'critical' ? 'rgba(239,68,68,0.3)' : current.priority === 'high' ? 'rgba(255,138,50,0.3)' : 'rgba(59,130,246,0.3)',
                color: current.priority === 'critical' ? '#FCA5A5' : current.priority === 'high' ? 'var(--color-electric-orange)' : '#93C5FD',
              }}>
                {current.priority}
              </span>
            )}
          </div>
          {current ? (
            <>
              <div className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>
                {current.sender_name || current.sender_phone || 'Unknown'}
              </div>
              <div className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>
                Duration: {fmtDur(current.audio_duration)}
                {current.ai_intent ? ` · ${current.ai_intent.replace(/_/g, ' ')}` : ''}
              </div>
            </>
          ) : (
            <div className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>No messages yet</div>
          )}
        </div>

        {/* Waveform */}
        <div className="h-10 flex items-end justify-center gap-0.5 rounded px-2" style={{ background: 'rgba(0,0,0,0.3)' }}>
          {waveHeights.map((h, i) => (
            <div key={i} className="rounded-full transition-all" style={{
              width: '3px', height: `${h}px`,
              background: isPlaying ? `linear-gradient(to top, var(--color-electric-orange), var(--color-neon-violet))` : '#3D2060',
              transition: isPlaying ? 'height 0.1s ease' : 'height 0.5s ease',
            }} />
          ))}
        </div>

        {/* Tape progress */}
        <div className="mt-3 h-1 rounded-full overflow-hidden" style={{ background: '#1a0f2e' }}>
          <div className="h-full rounded-full transition-all duration-200" style={{
            width: totalMessages ? `${((currentMessage + 1) / totalMessages) * 100}%` : '0%',
            background: 'var(--gradient-accent)',
          }} />
        </div>
      </div>

      {/* Controls */}
      <div className="px-6 py-5">
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => goTo(currentMessage - 1)} disabled={currentMessage === 0}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 disabled:opacity-40"
            style={{
              background: 'linear-gradient(145deg, #2a1545, #1a0f2e)',
              border: '1px solid #3D2060',
              boxShadow: '2px 2px 4px rgba(0,0,0,0.5), -1px -1px 2px rgba(255,255,255,0.03)',
              color: 'var(--color-cool-gray)',
            }}
            aria-label="Previous message">
            <SkipForward className="w-4 h-4 rotate-180" />
          </button>

          <button onClick={togglePlay} disabled={!current?.audio_url || current?.audio_available === false}
            className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 disabled:opacity-40"
            style={{
              background: isPlaying ? 'linear-gradient(145deg, #cc6b25, #ff8a32)' : 'var(--gradient-accent)',
              boxShadow: `2px 2px 6px rgba(0,0,0,0.5), -1px -1px 3px rgba(255,255,255,0.05), ${isPlaying ? '0 0 20px rgba(255,138,50,0.5)' : ''}`,
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? (
              <Pause className="w-6 h-6" style={{ color: 'var(--color-midnight-plum)' }} />
            ) : (
              <Play className="w-6 h-6 ml-1" style={{ color: 'var(--color-midnight-plum)' }} />
            )}
          </button>

          <button onClick={() => goTo(currentMessage + 1)} disabled={currentMessage >= messages.length - 1}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 disabled:opacity-40"
            style={{
              background: 'linear-gradient(145deg, #2a1545, #1a0f2e)',
              border: '1px solid #3D2060',
              boxShadow: '2px 2px 4px rgba(0,0,0,0.5), -1px -1px 2px rgba(255,255,255,0.03)',
              color: 'var(--color-cool-gray)',
            }}
            aria-label="Next message">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          <div className="w-2 h-2 rounded-full" style={{
            background: audioError ? 'var(--color-error)' : 'var(--color-error)',
            opacity: blink ? 1 : 0.2, transition: 'opacity 0.3s',
            boxShadow: blink ? '0 0 6px var(--color-error)' : 'none',
          }} />
          <span className="text-xs font-mono tracking-wider" style={{ color: 'var(--color-cool-gray)' }}>
            {audioError ? 'AUDIO ERROR' : isPlaying ? 'PLAYING' : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* Bottom vent lines (decorative) */}
      <div className="px-6 pb-5 flex justify-center gap-1" aria-hidden="true">
        {Array(12).fill(0).map((_, i) => (
          <div key={i} className="rounded-full" style={{ width: '2px', height: '8px', background: '#2a1545' }} />
        ))}
      </div>
    </div>
  );
};

export default RetroAnsweringMachine;
