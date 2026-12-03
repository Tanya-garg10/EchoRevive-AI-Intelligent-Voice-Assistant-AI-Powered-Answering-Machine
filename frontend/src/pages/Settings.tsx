import React, { useState } from 'react';
import { User, Mic, Brain, Shield, Palette, Bell } from 'lucide-react';

const sections = [
  { id: 'profile', icon: User, label: 'Profile' },
  { id: 'audio', icon: Mic, label: 'Audio' },
  { id: 'ai', icon: Brain, label: 'AI Config' },
  { id: 'notifications', icon: Bell, label: 'Notifications' },
  { id: 'appearance', icon: Palette, label: 'Appearance' },
  { id: 'security', icon: Shield, label: 'Security' },
];

const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button onClick={onChange} className="relative w-11 h-6 rounded-full transition-all duration-200"
    style={{ background: checked ? 'var(--gradient-accent)' : 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
    <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200"
      style={{ left: checked ? '22px' : '2px' }} />
  </button>
);

const Settings: React.FC = () => {
  const [active, setActive] = useState('profile');
  const [toggles, setToggles] = useState({ autoplay: true, notifications: true, demo: true, darkMode: true, emailNotifs: false });
  const toggle = (k: keyof typeof toggles) => setToggles(prev => ({ ...prev, [k]: !prev[k] }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Settings</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Manage your EchoRevive AI preferences</p>
      </div>

      <div className="flex gap-6">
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
        <div className="flex-1 card space-y-6">
          {active === 'profile' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Profile Settings</h2>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold"
                  style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>D</div>
                <button className="px-4 py-2 rounded-lg text-sm font-medium" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--color-warm-ivory)' }}>
                  Change Avatar
                </button>
              </div>
              {[{ label: 'Full Name', val: 'Demo User' }, { label: 'Email', val: 'demo@echorevive.ai' }, { label: 'Organization', val: 'Demo Organization' }].map(f => (
                <div key={f.label}>
                  <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>{f.label}</label>
                  <input defaultValue={f.val} className="input" />
                </div>
              ))}
              <button className="px-6 py-2.5 rounded-xl font-semibold" style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)' }}>Save Changes</button>
            </>
          )}

          {active === 'audio' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Audio Settings</h2>
              <div className="space-y-4">
                {[
                  { label: 'Auto-play messages', key: 'autoplay', desc: 'Automatically play new messages when inbox opens' },
                  { label: 'Demo mode', key: 'demo', desc: 'Show demo data without backend connection' },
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
                <select className="input" defaultValue="Professional">
                  {['Professional', 'Friendly', 'Formal', 'Casual'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>Minimum Confidence Threshold</label>
                <input type="range" min="50" max="99" defaultValue="80" className="w-full" style={{ accentColor: 'var(--color-electric-orange)' }} />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>Gemini API Key</label>
                <input type="password" placeholder="AIza..." className="input" />
              </div>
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
              <div>
                <label className="text-sm font-medium block mb-2" style={{ color: 'var(--color-cool-gray)' }}>Accent Color</label>
                <div className="flex gap-3">
                  {['#FF8A32','#A855F7','#67E8F9','#10B981','#FB7185'].map(c => (
                    <button key={c} className="w-8 h-8 rounded-full border-2 transition-all duration-200 hover:scale-110"
                      style={{ background: c, borderColor: c === '#FF8A32' ? 'white' : 'transparent' }} />
                  ))}
                </div>
              </div>
            </>
          )}

          {active === 'security' && (
            <>
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>Security</h2>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 hover:scale-[1.01]" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <div className="text-left">
                    <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>Change Password</div>
                    <div className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Update your account password</div>
                  </div>
                  <Shield className="w-5 h-5" style={{ color: 'var(--color-cool-gray)' }} />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 hover:scale-[1.01]" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <div className="text-left">
                    <div className="font-medium" style={{ color: 'var(--color-warm-ivory)' }}>Export My Data</div>
                    <div className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Download all your data as JSON</div>
                  </div>
                  <Shield className="w-5 h-5" style={{ color: 'var(--color-cool-gray)' }} />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <div className="text-left">
                    <div className="font-medium" style={{ color: '#FCA5A5' }}>Delete Account</div>
                    <div className="text-sm" style={{ color: 'rgba(252,165,165,0.6)' }}>Permanently remove all data</div>
                  </div>
                  <Shield className="w-5 h-5" style={{ color: '#FCA5A5' }} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
