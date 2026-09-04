import { useState, useEffect, useCallback } from 'react';
import { Search, Terminal, Wifi, WifiOff, Cpu, Activity } from 'lucide-react';

const sections = ['about', 'stack', 'projects', 'path', 'learnings', 'blog', 'contact'] as const;
type Section = (typeof sections)[number];

const sectionLabels: Record<Section, string> = {
  about: 'About',
  stack: 'Stack',
  projects: 'Projects',
  path: 'Path',
  learnings: 'Learn',
  blog: 'Blog',
  contact: 'Contact',
};

function formatTime(d: Date) {
  return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function CyberTopBar({
  currentSection,
  onNavigate,
  onOpenTerminal,
  onOpenPalette,
  onOpenLauncher,
}: {
  currentSection: string;
  onNavigate: (s: string) => void;
  onOpenTerminal: () => void;
  onOpenPalette: () => void;
  onOpenLauncher: () => void;
}) {
  const [time, setTime] = useState(() => formatTime(new Date()));
  const [simCpu, setSimCpu] = useState(12);
  const [simMem, setSimMem] = useState(34);
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const id = setInterval(() => {
      setTime(formatTime(new Date()));
      setSimCpu((c) => Math.max(5, Math.min(45, c + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 6))));
      setSimMem((m) => Math.max(20, Math.min(60, m + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3))));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const handleOnline = useCallback(() => setOnline(true), []);
  const handleOffline = useCallback(() => setOnline(false), []);

  useEffect(() => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  return (
    <header className="cyber-topbar" role="banner" aria-label="System top bar">
      <div className="container-wide">
        <div className="cyber-topbar-left">
          <a
            href="#top"
            className="brand"
            style={{ gap: 8, textDecoration: 'none' }}
            onClick={(e) => { e.preventDefault(); onNavigate('top'); }}
            aria-label="Home"
          >
            <span className="brand-mark">AZ</span>
          </a>
          <div className="cyber-topbar-sep" />
          <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Abdallah Zaid</span>
          <div className="cyber-topbar-sep" />
          {sections.map((s) => (
            <button
              key={s}
              className={`cyber-ws-pill ${currentSection === s ? 'is-active' : ''}`}
              onClick={() => onNavigate(s)}
              aria-label={`Navigate to ${sectionLabels[s]}`}
              aria-current={currentSection === s ? 'true' : undefined}
            >
              {sectionLabels[s]}
            </button>
          ))}
        </div>

        <div className="cyber-topbar-center">
          <span className="cyber-clock">{time}</span>
        </div>

        <div className="cyber-topbar-right">
          <div className="cyber-topbar-stat">
            <Cpu size={11} />
            <span className="stat-label">CPU</span>
            <span className="stat-value">{simCpu}%</span>
          </div>
          <div className="cyber-topbar-sep" />
          <div className="cyber-topbar-stat">
            <Activity size={11} />
            <span className="stat-label">MEM</span>
            <span className="stat-value">{simMem}%</span>
          </div>
          <div className="cyber-topbar-sep" />
          <div className="cyber-topbar-stat">
            {online ? <Wifi size={11} style={{ color: 'var(--neon-green)' }} /> : <WifiOff size={11} style={{ color: 'var(--error)' }} />}
            <span className="stat-value" style={{ color: online ? 'var(--neon-green)' : 'var(--error)' }}>
              {online ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>
          <div className="cyber-topbar-sep" />
          <button className="cyber-launcher-btn" onClick={onOpenPalette} aria-label="Search or command">
            <Search size={11} /> <kbd className="palette-kbd-sm">⌘K</kbd>
          </button>
          <button className="cyber-launcher-btn" onClick={onOpenTerminal} aria-label="Open terminal">
            <Terminal size={11} />
          </button>
          <button className="cyber-launcher-btn" onClick={onOpenLauncher} aria-label="App launcher">
            ≡
          </button>
        </div>
      </div>
    </header>
  );
}
