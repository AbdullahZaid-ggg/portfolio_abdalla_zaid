import { useEffect, useRef, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { useTerminal } from '@/hooks/use-terminal';
import TrafficLights from './traffic-lights';
import type { ThemeName } from '@/lib/site-config';

export default function Terminal({
  open,
  onClose,
  setTheme,
}: {
  open: boolean;
  onClose: () => void;
  setTheme?: (t: ThemeName) => void;
}) {
  const {
    lines,
    input,
    setInput,
    submitCommand,
    navigateHistory,
    clearTerminal,
    inputRef,
  } = useTerminal(setTheme);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open, inputRef]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      submitCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      navigateHistory('up');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      navigateHistory('down');
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      clearTerminal();
    } else if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault();
      setInput('');
    }
  };

  if (!open) return null;

  return (
    <div className="terminal-overlay" role="dialog" aria-label="Terminal">
      <div className="terminal-window terminal-modal">
        <div className="terminal-header">
          <TrafficLights />
          <span className="terminal-title">guest@portfolio: ~</span>
          <button
            className="terminal-close"
            onClick={onClose}
            aria-label="Close terminal"
          >
            <X size={14} />
          </button>
        </div>
        <div className="terminal-output" ref={scrollRef}>
          {lines.map((line) => (
            <div key={line.id} className={`terminal-line ${line.type}`}>
              {line.text}
            </div>
          ))}
          <div className="terminal-input-line">
            <span className="terminal-prompt">
              <span className="terminal-green">guest@portfolio</span>
              <span className="terminal-dim">:~$</span>{' '}
            </span>
            <input
              ref={inputRef}
              className="terminal-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal input"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
