import { useState, useEffect } from 'react';

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  const filled = Math.round(progress / 5);
  const empty = 20 - filled;

  return (
    <div className="scroll-progress" aria-label="Reading progress">
      <span className="scroll-progress-bar">
        [{'='.repeat(filled)}{'>'.repeat(filled < 20 ? 1 : 0)}{' '.repeat(empty > 0 ? empty - (filled < 20 ? 1 : 0) : 0)}] {Math.round(progress)}%
      </span>
    </div>
  );
}
