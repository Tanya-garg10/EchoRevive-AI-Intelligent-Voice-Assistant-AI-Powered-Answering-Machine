import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, Radio } from 'lucide-react';

const RetroAnsweringMachine: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [displayCount, setDisplayCount] = useState(0);
  const [waveHeights, setWaveHeights] = useState<number[]>(Array(20).fill(2));
  const [blink, setBlink] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalMessages = 8;

  // Animate message counter
  useEffect(() => {
    const timer = setInterval(() => {
      setDisplayCount((prev) => (prev < totalMessages ? prev + 1 : prev));
    }, 200);
    return () => clearInterval(timer);
  }, []);

  // Blink effect for recording indicator
  useEffect(() => {
    const timer = setInterval(() => setBlink((b) => !b), 800);
    return () => clearInterval(timer);
  }, []);

  // Waveform animation while playing
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setWaveHeights(
          Array(20).fill(0).map(() => Math.random() * 28 + 4)
        );
      }, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setWaveHeights(Array(20).fill(2));
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  const messages = [
    { from: 'John Smith', duration: '0:42', priority: 'HIGH' },
    { from: 'Sarah J.', duration: '1:15', priority: 'NORMAL' },
    { from: 'Acme Corp', duration: '0:33', priority: 'CRITICAL' },
    { from: 'Mike Chen', duration: '2:01', priority: 'LOW' },
  ];

  return (
    <div
      className="rounded-2xl overflow-hidden relative"
      style={{
        background: 'linear-gradient(145deg, #1a0f2e 0%, #0d0718 100%)',
        border: '2px solid #3D2060',
        boxShadow: '0 0 40px rgba(168, 85, 247, 0.15), inset 0 0 60px rgba(0,0,0,0.5)',
      }}
    >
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
            <Radio
              className="w-4 h-4"
              style={{ color: 'var(--color-electric-orange)' }}
            />
            <span
              className="text-xs font-mono font-bold uppercase tracking-widest"
              style={{ color: 'var(--color-neon-violet)' }}
            >
              EchoRevive AI-X1
            </span>
          </div>
          {/* Power light */}
          <div
            className="w-3 h-3 rounded-full"
            style={{
              background: 'var(--color-success)',
              boxShadow: '0 0 8px var(--color-success)',
              opacity: blink ? 1 : 0.4,
              transition: 'opacity 0.3s',
            }}
          />
        </div>
        <div
          className="text-xs font-mono"
          style={{ color: 'var(--color-cool-gray)' }}
        >
          INTELLIGENT ANSWERING SYSTEM
        </div>
      </div>

      {/* Digital display */}
      <div
        className="mx-6 mt-5 p-4 rounded-lg font-mono"
        style={{
          background: '#0a0510',
          border: '1px solid #2a1545',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.8)',
        }}
      >
        {/* Message counter row */}
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-xs tracking-widest"
            style={{ color: '#6B5F7A' }}
          >
            MESSAGES
          </span>
          <div className="flex items-center gap-2">
            <span
              className="text-3xl font-bold tabular-nums"
              style={{
                color: 'var(--color-electric-orange)',
                textShadow: '0 0 10px var(--color-electric-orange)',
                fontFamily: '"JetBrains Mono", monospace',
              }}
            >
              {String(displayCount).padStart(2, '0')}
            </span>
            <span
              className="text-xs"
              style={{ color: '#6B5F7A' }}
            >
              NEW
            </span>
          </div>
        </div>

        {/* Current message */}
        <div
          className="p-3 rounded-md mb-3"
          style={{
            background: 'rgba(168, 85, 247, 0.08)',
            border: '1px solid rgba(168, 85, 247, 0.2)',
          }}
        >
          <div className="flex items-center justify-between mb-1">
            <span
              className="text-xs font-semibold"
              style={{ color: 'var(--color-soft-cyan)' }}
            >
              MSG {String(currentMessage + 1).padStart(2, '0')} / {String(messages.length).padStart(2, '0')}
            </span>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded"
              style={{
                background:
                  messages[currentMessage].priority === 'CRITICAL'
                    ? 'rgba(239,68,68,0.3)'
                    : messages[currentMessage].priority === 'HIGH'
                    ? 'rgba(255,138,50,0.3)'
                    : 'rgba(59,130,246,0.3)',
                color:
                  messages[currentMessage].priority === 'CRITICAL'
                    ? '#FCA5A5'
                    : messages[currentMessage].priority === 'HIGH'
                    ? 'var(--color-electric-orange)'
                    : '#93C5FD',
              }}
            >
              {messages[currentMessage].priority}
            </span>
          </div>
          <div
            className="text-sm font-semibold"
            style={{ color: 'var(--color-warm-ivory)' }}
          >
            {messages[currentMessage].from}
          </div>
          <div
            className="text-xs"
            style={{ color: 'var(--color-cool-gray)' }}
          >
            Duration: {messages[currentMessage].duration}
          </div>
        </div>

        {/* Waveform */}
        <div
          className="h-10 flex items-end justify-center gap-0.5 rounded px-2"
          style={{ background: 'rgba(0,0,0,0.3)' }}
        >
          {waveHeights.map((h, i) => (
            <div
              key={i}
              className="rounded-full transition-all"
              style={{
                width: '3px',
                height: `${h}px`,
                background:
                  isPlaying
                    ? `linear-gradient(to top, var(--color-electric-orange), var(--color-neon-violet))`
                    : '#3D2060',
                transition: isPlaying ? 'height 0.1s ease' : 'height 0.5s ease',
              }}
            />
          ))}
        </div>

        {/* Tape progress */}
        <div
          className="mt-3 h-1 rounded-full overflow-hidden"
          style={{ background: '#1a0f2e' }}
        >
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${((currentMessage + 1) / messages.length) * 100}%`,
              background: 'var(--gradient-accent)',
            }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="px-6 py-5">
        {/* Physical-style buttons */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setCurrentMessage((prev) => Math.max(0, prev - 1))}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95"
            style={{
              background: 'linear-gradient(145deg, #2a1545, #1a0f2e)',
              border: '1px solid #3D2060',
              boxShadow: '2px 2px 4px rgba(0,0,0,0.5), -1px -1px 2px rgba(255,255,255,0.03)',
              color: 'var(--color-cool-gray)',
            }}
            aria-label="Previous message"
          >
            <SkipForward className="w-4 h-4 rotate-180" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95"
            style={{
              background: isPlaying
                ? 'linear-gradient(145deg, #cc6b25, #ff8a32)'
                : 'var(--gradient-accent)',
              boxShadow: `2px 2px 6px rgba(0,0,0,0.5), -1px -1px 3px rgba(255,255,255,0.05), ${
                isPlaying ? '0 0 20px rgba(255,138,50,0.5)' : ''
              }`,
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" style={{ color: 'var(--color-midnight-plum)' }} />
            ) : (
              <Play className="w-6 h-6 ml-1" style={{ color: 'var(--color-midnight-plum)' }} />
            )}
          </button>

          <button
            onClick={() => setCurrentMessage((prev) => Math.min(messages.length - 1, prev + 1))}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95"
            style={{
              background: 'linear-gradient(145deg, #2a1545, #1a0f2e)',
              border: '1px solid #3D2060',
              boxShadow: '2px 2px 4px rgba(0,0,0,0.5), -1px -1px 2px rgba(255,255,255,0.03)',
              color: 'var(--color-cool-gray)',
            }}
            aria-label="Next message"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Recording indicator */}
        <div className="flex items-center justify-center gap-2 mt-4">
          <div
            className="w-2 h-2 rounded-full"
            style={{
              background: 'var(--color-error)',
              opacity: blink ? 1 : 0.2,
              transition: 'opacity 0.3s',
              boxShadow: blink ? '0 0 6px var(--color-error)' : 'none',
            }}
          />
          <span
            className="text-xs font-mono tracking-wider"
            style={{ color: 'var(--color-cool-gray)' }}
          >
            {isPlaying ? 'PLAYING' : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* Bottom vent lines (decorative) */}
      <div
        className="px-6 pb-5 flex justify-center gap-1"
        aria-hidden="true"
      >
        {Array(12).fill(0).map((_, i) => (
          <div
            key={i}
            className="rounded-full"
            style={{
              width: '2px',
              height: '8px',
              background: '#2a1545',
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default RetroAnsweringMachine;
