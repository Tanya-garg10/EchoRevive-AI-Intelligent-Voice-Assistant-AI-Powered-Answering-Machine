import React, { useState } from 'react';
import { Brain, Mic, Target, Zap, CheckSquare, Calendar, Users, MessageSquare, AlertCircle } from 'lucide-react';

const SAMPLE = {
  from: 'Sarah Johnson — TechVentures',
  time: 'Today 11:30 AM',
  duration: '1:15',
  transcription: 'This is urgent. We need a decision on the contract by end of day today. Our board meeting is tomorrow morning and we need everything signed. The terms we agreed on last Thursday should still stand. Please call me back immediately at extension 4421.',
  summary: 'Sarah needs an urgent contract decision before EOD for a board meeting tomorrow. References last Thursday\'s agreed terms and requests immediate callback.',
  intent: { label: 'Urgent Contract Request', confidence: 96 },
  priority: { label: 'CRITICAL', confidence: 98, reasons: ['Explicit urgency ("end of day")', 'Board meeting mentioned', 'Deadline pressure', 'Request for immediate callback'] },
  sentiment: { label: 'Stressed / Pressured', score: -0.6 },
  entities: ['Sarah Johnson', 'TechVentures', 'Extension 4421'],
  dates: ['End of day today', 'Tomorrow morning (board meeting)', 'Last Thursday (agreement date)'],
  tasks: ['Call Sarah back at ext. 4421 immediately', 'Review contract terms from last Thursday', 'Sign contract before EOD'],
  resurrectScore: 92,
  resurrectReason: 'High urgency, explicit deadline, action required, key stakeholder.',
};

const confidenceColor = (c: number) => c >= 90 ? '#10B981' : c >= 75 ? '#FF8A32' : '#EF4444';

const AIIntelligence: React.FC = () => {
  const [tab, setTab] = useState<'analysis'|'entities'|'tasks'|'response'>('analysis');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>AI Intelligence Center</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Deep analysis of voice message intelligence</p>
      </div>

      {/* Message header */}
      <div className="card">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl"
              style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>S</div>
            <div>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>{SAMPLE.from}</h2>
              <p style={{ color: 'var(--color-cool-gray)' }}>{SAMPLE.time} · {SAMPLE.duration}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#FCA5A5' }}>CRITICAL</span>
            <span className="badge" style={{ background: 'rgba(168,85,247,0.15)', color: '#C084FC' }}>Demo</span>
          </div>
        </div>

        {/* Transcription */}
        <div className="mt-5 p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
          <div className="flex items-center gap-2 mb-2">
            <Mic className="w-4 h-4" style={{ color: 'var(--color-soft-cyan)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Transcription</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-cool-gray)' }}>"{SAMPLE.transcription}"</p>
        </div>
      </div>

      {/* Resurrection Score */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(255,138,50,0.1), rgba(168,85,247,0.1))', border: '1px solid rgba(255,138,50,0.3)' }}>
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1a0f2e" strokeWidth="2.5" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#grad)" strokeWidth="2.5"
                strokeDasharray={`${SAMPLE.resurrectScore} 100`} strokeLinecap="round" />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FF8A32" /><stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold" style={{ color: 'var(--color-electric-orange)' }}>{SAMPLE.resurrectScore}</span>
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>Resurrection Score</h3>
            <p className="text-sm mb-2" style={{ color: 'var(--color-cool-gray)' }}>{SAMPLE.resurrectReason}</p>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" style={{ color: 'var(--color-error)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--color-error)' }}>Requires immediate attention</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 rounded-xl" style={{ background: 'var(--glass-dark-bg)', border: '1px solid var(--glass-border)' }}>
        {(['analysis','entities','tasks','response'] as const).map(t => (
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
          {/* Summary */}
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4" style={{ color: 'var(--color-neon-violet)' }} />
              <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>AI Summary</span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-cool-gray)' }}>{SAMPLE.summary}</p>
          </div>

          {/* Intent */}
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4" style={{ color: 'var(--color-soft-cyan)' }} />
              <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Intent Detection</span>
            </div>
            <p className="text-lg font-bold mb-2" style={{ color: 'var(--color-soft-cyan)' }}>{SAMPLE.intent.label}</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
                <div className="h-full rounded-full" style={{ width: `${SAMPLE.intent.confidence}%`, background: confidenceColor(SAMPLE.intent.confidence) }} />
              </div>
              <span className="text-sm font-bold" style={{ color: confidenceColor(SAMPLE.intent.confidence) }}>{SAMPLE.intent.confidence}%</span>
            </div>
          </div>

          {/* Priority */}
          <div className="card md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4" style={{ color: 'var(--color-electric-orange)' }} />
              <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Priority Classification</span>
              <span className="ml-auto badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#FCA5A5' }}>{SAMPLE.priority.label}</span>
              <span className="text-sm font-bold" style={{ color: confidenceColor(SAMPLE.priority.confidence) }}>{SAMPLE.priority.confidence}% confident</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLE.priority.reasons.map((r, i) => (
                <div key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-cool-gray)' }}>
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--color-electric-orange)' }} />
                  {r}
                </div>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4" style={{ color: 'var(--color-warning)' }} />
              <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Dates & Deadlines</span>
            </div>
            {SAMPLE.dates.map((d, i) => (
              <div key={i} className="flex items-center gap-2 py-1.5 text-sm" style={{ color: 'var(--color-cool-gray)' }}>
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--color-warning)' }} />
                {d}
              </div>
            ))}
          </div>

          {/* Sentiment */}
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4" style={{ color: '#FB7185' }} />
              <span className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>Sentiment Analysis</span>
            </div>
            <p className="text-lg font-bold mb-2" style={{ color: '#FB7185' }}>{SAMPLE.sentiment.label}</p>
            <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'var(--glass-bg)' }}>
              <div className="absolute inset-0 flex">
                <div className="w-1/2 h-full" style={{ background: 'linear-gradient(to right, #10B981, transparent)' }} />
                <div className="w-1/2 h-full" style={{ background: 'linear-gradient(to right, transparent, #EF4444)' }} />
              </div>
              <div className="absolute top-0 bottom-0 w-1 rounded-full bg-white"
                style={{ left: `${((SAMPLE.sentiment.score + 1) / 2) * 100}%` }} />
            </div>
            <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>
              <span>Positive</span><span>Negative</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'entities' && (
        <div className="card space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5" style={{ color: 'var(--color-neon-violet)' }} />
            <h3 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Extracted Entities</h3>
          </div>
          {SAMPLE.entities.map((e, i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold"
                style={{ background: 'rgba(168,85,247,0.2)', color: '#C084FC' }}>{e.charAt(0)}</div>
              <span style={{ color: 'var(--color-warm-ivory)' }}>{e}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'tasks' && (
        <div className="card space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <CheckSquare className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
            <h3 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Extracted Tasks</h3>
          </div>
          {SAMPLE.tasks.map((t, i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
              <div className="w-6 h-6 rounded-full border-2 flex-shrink-0" style={{ borderColor: 'var(--color-neon-violet)' }} />
              <span style={{ color: 'var(--color-warm-ivory)' }}>{t}</span>
              <button className="ml-auto text-xs px-3 py-1 rounded-full font-medium"
                style={{ background: 'rgba(255,138,50,0.15)', color: 'var(--color-electric-orange)' }}>
                Add to Tasks
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'response' && (
        <div className="card space-y-4">
          <h3 className="text-lg font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Suggested Response</h3>
          <div className="p-4 rounded-xl italic" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-cool-gray)' }}>
            "Hi Sarah, I've received your message. I'm reviewing the contract terms we agreed on last Thursday and will have everything ready for your signature. I'll call you back at extension 4421 within the hour. Thank you for the heads up about the board meeting."
          </div>
          <button className="w-full py-3 rounded-xl font-semibold transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>
            Open in Response Studio
          </button>
        </div>
      )}
    </div>
  );
};

export default AIIntelligence;
