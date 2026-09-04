import { useState, useEffect } from 'react';

export default function StatusBar({
  currentSection,
  themeName,
}: {
  currentSection: string;
  themeName: string;
}) {
  const [time, setTime] = useState('');
  const [uptime, setUptime] = useState('0:00');
  const startTime = useState(() => Date.now())[0];

  useEffect(() => {
    const tick = () => {
      setTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
      const diff = Math.floor((Date.now() - startTime) / 1000);
      const m = Math.floor(diff / 60);
      const s = diff % 60;
      setUptime(`${m}:${s.toString().padStart(2, '0')}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startTime]);

  return (
    <footer className="status-bar" role="contentinfo" aria-label="Status bar">
      <div className="status-bar-inner">
        <span className="status-bar-left">
          <span className="status-mode">NORMAL</span>
          <span className="status-sep">│</span>
          <span>VISITING: /{currentSection.toUpperCase()}</span>
        </span>
        <span className="status-bar-center">
          <span className="status-dot-inline" />
          <span>{themeName}</span>
          <span className="status-sep">│</span>
          <span>utf-8</span>
          <span className="status-sep">│</span>
          <span>react@19</span>
          <span className="status-sep">│</span>
          <span style={{ color: 'var(--neon-green)' }}>[SYS_OK]</span>
        </span>
        <span className="status-bar-right">
          <span>{time}</span>
          <span className="status-sep">│</span>
          <span>up {uptime}</span>
        </span>
      </div>
    </footer>
  );
}
