import { useState, useEffect } from 'react';

const bootLines = [
  { text: '[BOOTSTRAPPING_SYSTEM_KERNEL]', ok: true, delay: 100 },
  { text: '[LOADING_MODULES: react@19 + vite@7 + typescript@5]', ok: true, delay: 250 },
  { text: '[INITIALIZING_THEME_ENGINE: catppuccin_mocha]', ok: true, delay: 400 },
  { text: '[MOUNTING_CYBER_UI: workspace_hud.active]', ok: true, delay: 550 },
  { text: '[CHECKING_NETWORK: connectivity_ok]', ok: true, delay: 700 },
  { text: '[SYSTEM_READY: welcome_abdallah]', ok: true, delay: 850 },
];

export default function CyberPreloader({ onDone }: { onDone: () => void }) {
  const [done, setDone] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mq.matches);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDone(true);
      setTimeout(onDone, 600);
    }, prefersReduced ? 400 : 1800);
    return () => clearTimeout(timeout);
  }, [onDone, prefersReduced]);

  if (prefersReduced) return null;

  return (
    <div className={`cyber-preloader ${done ? 'is-done' : ''}`} aria-label="System loading">
      <div style={{ marginBottom: 28, color: 'var(--text-muted)', fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase' }}>
        PORTFOLIO OS v2.4.0
      </div>
      {bootLines.map((line) => (
        <div
          key={line.text}
          className="boot-line"
          style={{ animationDelay: `${line.delay}s` }}
        >
          <span className={line.ok ? 'boot-ok' : ''}> {line.ok ? '✓' : '✗'} </span>
          <span className="boot-dim">{line.text}</span>
        </div>
      ))}
      <div className="boot-bar">
        <div className="boot-bar-fill" />
      </div>
    </div>
  );
}
