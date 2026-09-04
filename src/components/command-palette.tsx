import { useState, useEffect, useRef, useCallback, type KeyboardEvent } from 'react';
import { Search, ArrowRight, Command } from 'lucide-react';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { siteConfig } from '@/lib/site-config';

interface PaletteItem {
  id: string;
  label: string;
  category: string;
  action: () => void;
  shortcut?: string;
}

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onToggleTerminal,
  onToggleTheme,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: string) => void;
  onToggleTerminal: () => void;
  onToggleTheme: () => void;
}) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: PaletteItem[] = [
    { id: 'about', label: 'About', category: 'Navigate', action: () => { onNavigate('about'); onClose(); } },
    { id: 'stack', label: 'Tech Stack', category: 'Navigate', action: () => { onNavigate('stack'); onClose(); } },
    { id: 'projects', label: 'Projects', category: 'Navigate', action: () => { onNavigate('projects'); onClose(); } },
    { id: 'learnings', label: 'Learnings', category: 'Navigate', action: () => { onNavigate('learnings'); onClose(); } },
    { id: 'blog', label: 'Blog', category: 'Navigate', action: () => { onNavigate('blog'); onClose(); } },
    { id: 'contact', label: 'Contact', category: 'Navigate', action: () => { onNavigate('contact'); onClose(); } },
    { id: 'terminal', label: 'Open Terminal', category: 'Actions', action: () => { onToggleTerminal(); onClose(); }, shortcut: '`' },
    { id: 'theme', label: 'Toggle Theme', category: 'Actions', action: () => { onToggleTheme(); onClose(); }, shortcut: 'T' },
    { id: 'resume', label: 'Download Resume', category: 'Actions', action: () => { window.open(siteConfig.resumeUrl, '_blank'); onClose(); } },
    { id: 'email', label: 'Copy Email', category: 'Actions', action: () => { navigator.clipboard?.writeText(siteConfig.email); onClose(); } },
    { id: 'github', label: 'GitHub Profile', category: 'Links', action: () => { window.open(siteConfig.github, '_blank', 'noopener,noreferrer'); onClose(); } },
    { id: 'linkedin', label: 'LinkedIn Profile', category: 'Links', action: () => { window.open(siteConfig.linkedin, '_blank', 'noopener,noreferrer'); onClose(); } },
  ];

  const filtered = query
    ? items.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase()),
      )
    : items;

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const executeItem = useCallback(
    (idx: number) => {
      filtered[idx]?.action();
    },
    [filtered],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeItem(selectedIdx);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  useKeyboardShortcuts({
    'mod+k': () => (open ? onClose() : undefined),
  });

  if (!open) return null;

  return (
    <div className="palette-overlay" onClick={onClose} role="dialog" aria-label="Command palette">
      <div className="palette-modal" onClick={(e) => e.stopPropagation()}>
        <div className="palette-input-wrap">
          <Search size={16} className="palette-search-icon" />
          <input
            ref={inputRef}
            className="palette-input"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoComplete="off"
          />
          <kbd className="palette-kbd">ESC</kbd>
        </div>
        <div className="palette-list">
          {filtered.length === 0 && (
            <div className="palette-empty">No results found.</div>
          )}
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              className={`palette-item ${idx === selectedIdx ? 'is-selected' : ''}`}
              onClick={item.action}
              onMouseEnter={() => setSelectedIdx(idx)}
            >
              <span className="palette-item-label">{item.label}</span>
              <span className="palette-item-right">
                {item.shortcut && <kbd className="palette-kbd-sm">{item.shortcut}</kbd>}
                <span className="palette-item-cat">{item.category}</span>
                <ArrowRight size={12} className="palette-item-arrow" />
              </span>
            </button>
          ))}
        </div>
        <div className="palette-footer">
          <span><kbd className="palette-kbd-sm">↑↓</kbd> Navigate</span>
          <span><kbd className="palette-kbd-sm">↵</kbd> Select</span>
          <span><kbd className="palette-kbd-sm">esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}
