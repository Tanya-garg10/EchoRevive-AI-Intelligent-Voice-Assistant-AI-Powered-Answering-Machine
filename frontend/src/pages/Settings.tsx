import React, { useState, useEffect } from 'react';
import { User, Mic, Brain, Shield, Palette, Bell, Activity, Download, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const sections = [
  { id: 'profile', icon: User, label: 'Profile' },
  { id: 'status', icon: Activity, label: 'System Status' },
  { id: 'audio', icon: Mic, label: 'Audio' },
  { id: 'ai', icon: Brain, label: 'AI Config' },
  { id: 'notifications', icon: Bell, label: 'Notifications' },
  { id: 'appearance', icon: Palette, label: 'Appearance' },
  { id: 'security', icon: Shield, label: 'Privacy & Data' },
];

const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button onClick={onChange} className="relative w-11 h-6 rounded-full transition-all duration-200"
    style={{ background: checked ? 'var(--gradient-accent)' : 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
    <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200"
      style={{ left: checked ? '22px' : '2px' }} />
  </button>
);

const statusColor: Record<string, string> = { online: '#6EE7B7', demo: '#FDBA74', offline: '#9CA3AF' };

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [active, setActive] = useState('profile');
  const [toggles, setToggles] = useState({ autoplay: true, notifications: true, demo: true, darkMode: true, emailNotifs: false });
  const [agents, setAgents] = useState<any[]>([]);
  const [backendOk, setBackendOk] = useState<boolean | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const toggle = (k: keyof typeof toggles) => setToggles(prev => ({ ...prev, [k]: !prev[k] }));

  useEffect(() => {
    (async () => {
      try {
        const health = await api.healthCheck();
        setBackendOk(health?.status === 'healthy' || !!health?.status);
        const ag = await api.agentStatus();
        setAgents(ag.agents);
      } catch {
        setBackendOk(false);
      }
    })();
  }, []);

  const exportData = async () => {
    setExporting(true);
    setExportMsg(null);
    try {
      const [messages, tasks, conversations] = await Promise.all([
        api.listMessages({ page_size: 200 }),
        api.listTasks({ page_size: 200 }),
        api.listConversations(1),
      ]);
      const data = {
        exported_at: new Date().toISOString(),
        user: user ? { email: user.email, name: user.name } : null,
        messages: messages.messages,
        tasks: tasks.tasks,
        conversations: conversations.conversations,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `echorevive-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportMsg('Export downloaded.');
    } catch (e: any) {
      setExportMsg(`Export failed: ${e.message}`);
    } finally {
      setExporting(false);
    }
  };

  const initials = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Settings</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Manage your EchoRevive AI preferences</p>
      </div>

      <div className="flex gap-6 flex-wrap">
        {/* Sidebar */}
        <div className="w-48 flex-shrink-0">
          <div className="card p-2">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActive(s.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 text-left"
                style={active === s.id ? { background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' } : { color: 'var(--color-cool-gray)' }}>
                <s.icon className="w-4 h-4" />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 card space-y-6 min-w-[280px]">
          {active === 'profile' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Profile Settings</h2>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold"
                  style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>{initials}</div>
                <div>
                  <div className="font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>{user?.name || 'User'}</div>
                  <div className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>{user?.email || ''}</div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>Email</label>
                <input value={user?.email || ''} disabled className="input opacity-60" />
                <p className="text-xs mt-1" style={{ color: 'var(--color-cool-gray)' }}>Profile editing coming soon — managed by the backend.</p>
              </div>
            </>
          )}

          {active === 'status' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>System Status</h2>
              <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                <div>
                  <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>Backend API</div>
                  <div className="text-sm mt-0.5" style={{ color: 'var(--color-cool-gray)' }}>
                    {backendOk === null ? 'Checking…' : backendOk ? 'Connected and healthy' : 'Unreachable — check that the backend is running'}
                  </div>
                </div>
                <div className="w-3 h-3 rounded-full" style={{
                  background: backendOk ? '#10B981' : backendOk === false ? '#EF4444' : '#6B7280',
                  boxShadow: `0 0 8px ${backendOk ? '#10B981' : '#EF4444'}`,
                }} />
              </div>
              <div className="space-y-2">
                {agents.map(a => (
                  <div key={a.id} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                    <div>
                      <div className="font-medium text-sm" style={{ color: 'var(--color-warm-ivory)' }}>{a.name}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--color-cool-gray)' }}>{a.model || a.note || a.description}</div>
                    </div>
                    <span className="text-xs font-semibold uppercase" style={{ color: statusColor[a.status] || '#9CA3AF' }}>{a.status}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>
                API keys are configured server-side only and never shown here.
              </p>
            </>
          )}

          {active === 'audio' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Audio Settings</h2>
              <div className="space-y-4">
                {[
                  { label: 'Auto-play messages', key: 'autoplay', desc: 'Automatically play new messages when inbox opens' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                    <div>
                      <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>{item.label}</div>
                      <div className="text-sm mt-0.5" style={{ color: 'var(--color-cool-gray)' }}>{item.desc}</div>
                    </div>
                    <Toggle checked={toggles[item.key as keyof typeof toggles]} onChange={() => toggle(item.key as keyof typeof toggles)} />
                  </div>
                ))}
              </div>
            </>
          )}

          {active === 'ai' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>AI Configuration</h2>
              <div>
                <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>Default Response Tone</label>
                <select className="input" defaultValue="professional">
                  {['professional', 'friendly', 'empathetic', 'formal', 'casual'].map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>Transcription Engine</label>
                <div className="p-4 rounded-xl text-sm" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-cool-gray)' }}>
                  {agents.find(a => a.id === 'transcription')?.status === 'online'
                    ? `Groq Whisper (${agents.find(a => a.id === 'transcription')?.model})`
                    : 'Demo transcription (GROQ_API_KEY not configured)'}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>Analysis Model</label>
                <div className="p-4 rounded-xl text-sm" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-cool-gray)' }}>
                  {agents.find(a => a.id === 'intent')?.model || 'Not configured'}
                </div>
              </div>
              <p className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>
                API keys live in the backend environment only — they are never exposed to the frontend.
              </p>
            </>
          )}

          {active === 'notifications' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Notifications</h2>
              <div className="space-y-4">
                {[
                  { label: 'Push Notifications', key: 'notifications', desc: 'Browser notifications for new messages' },
                  { label: 'Email Notifications', key: 'emailNotifs', desc: 'Send digest to your email' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                    <div>
                      <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>{item.label}</div>
                      <div className="text-sm mt-0.5" style={{ color: 'var(--color-cool-gray)' }}>{item.desc}</div>
                    </div>
                    <Toggle checked={toggles[item.key as keyof typeof toggles]} onChange={() => toggle(item.key as keyof typeof toggles)} />
                  </div>
                ))}
              </div>
            </>
          )}

          {active === 'appearance' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Appearance</h2>
              <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                <div>
                  <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>Dark Mode</div>
                  <div className="text-sm mt-0.5" style={{ color: 'var(--color-cool-gray)' }}>Use dark theme (recommended)</div>
                </div>
                <Toggle checked={toggles.darkMode} onChange={() => toggle('darkMode')} />
              </div>
            </>
          )}

          {active === 'security' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Privacy & Data</h2>
              <div className="space-y-3">
                <button onClick={exportData} disabled={exporting}
                  className="w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 hover:scale-[1.01] disabled:opacity-50"
                  style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <div className="text-left">
                    <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>Export My Data</div>
                    <div className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Download messages, tasks and conversations as JSON</div>
                    {exportMsg && <div className="text-xs mt-1" style={{ color: '#6EE7B7' }}>{exportMsg}</div>}
                  </div>
                  {exporting ? <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--color-cool-gray)' }} /> : <Download className="w-5 h-5" style={{ color: 'var(--color-cool-gray)' }} />}
                </button>
                <button onClick={async () => {
                  // Delete all messages via API then confirm
                  if (!window.confirm('Delete ALL your voice messages, audio and analyses? This cannot be undone.')) return;
                  try {
                    const res = await api.listMessages({ page_size: 200 });
                    for (const m of res.messages) await api.deleteMessage(m.id);
                    alert('All messages deleted.');
                  } catch (e: any) {
                    alert(`Delete failed: ${e.message}`);
                  }
                }}
                  className="w-full flex items-center justify-between p-4 rounded-xl"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <div className="text-left">
                    <div className="font-medium" style={{ color: '#FCA5A5' }}>Delete All Messages</div>
                    <div className="text-sm" style={{ color: 'rgba(252,165,165,0.6)' }}>Permanently remove all stored audio and records</div>
                  </div>
                  <Shield className="w-5 h-5" style={{ color: '#FCA5A5' }} />
                </button>
                <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>Account Deletion</div>
                  <div className="text-sm mt-0.5" style={{ color: 'var(--color-cool-gray)' }}>Account deletion is handled by the backend admin — contact support to remove your account.</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
