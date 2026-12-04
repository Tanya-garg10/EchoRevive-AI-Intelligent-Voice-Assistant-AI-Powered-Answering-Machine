import React, { useRef, useState } from 'react';
import { Play, MessageSquare, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, VoiceMessage } from '../../services/api';

const priorityColors: Record<string, { bg: string; text: string }> = {
  CRITICAL: { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5' },
  HIGH: { bg: 'rgba(255,138,50,0.15)', text: 'var(--color-electric-orange)' },
  NORMAL: { bg: 'rgba(59,130,246,0.15)', text: '#93C5FD' },
  LOW: { bg: 'rgba(107,114,128,0.15)', text: '#9CA3AF' },
};

const timeAgo = (iso?: string | null) => {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

const fmtDur = (s?: number) => s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';

const RecentMessages: React.FC<{ messages: VoiceMessage[] }> = ({ messages }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const play = (m: VoiceMessage) => {
    if (!m.audio_url || m.audio_available === false) return;
    if (playingId === m.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = api.audioUrl(m.audio_url);
    audioRef.current.onended = () => setPlayingId(null);
    audioRef.current.play().catch(() => {});
    setPlayingId(m.id);
  };

  return (
    <div className="card h-full">
      <audio ref={audioRef} className="hidden" />
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-5 h-5" style={{ color: 'var(--color-electric-orange)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Recent Messages</h2>
        </div>
        <Link to="/app/inbox" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: 'var(--color-electric-orange)' }}>
          View all <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {messages.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: 'var(--color-cool-gray)' }}>No messages yet — record one in the Recording Studio.</p>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => {
            const p = (m.priority || 'normal').toUpperCase();
            const pc = priorityColors[p] || priorityColors.NORMAL;
            const from = m.sender_name || m.sender_phone || 'Unknown';
            return (
              <div key={m.id}
                className="flex items-center gap-4 p-4 rounded-xl transition-all duration-200 cursor-pointer hover:border-opacity-50"
                style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}
                onClick={() => play(m)}>
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                    style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
                    {from.charAt(0).toUpperCase()}
                  </div>
                  {m.status === 'unread' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2"
                      style={{ background: 'var(--color-error)', borderColor: 'var(--color-midnight-plum)' }} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-sm" style={{ color: 'var(--color-warm-ivory)' }}>{from}</span>
                  </div>
                  <p className="text-xs truncate" style={{ color: 'var(--color-cool-gray)' }}>
                    {m.summary || m.title || m.transcription?.text || 'Voice message'}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: pc.bg, color: pc.text }}>{p}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{fmtDur(m.audio_duration)}</span>
                    <button className="w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                      style={{ background: 'var(--color-electric-orange)' }}
                      aria-label="Play message">
                      <Play className="w-3 h-3 ml-0.5" style={{ color: 'var(--color-midnight-plum)' }} />
                    </button>
                  </div>
                  <span className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>{timeAgo(m.created_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentMessages;
