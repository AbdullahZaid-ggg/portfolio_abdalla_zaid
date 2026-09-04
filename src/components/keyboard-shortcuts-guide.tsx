import { X } from 'lucide-react';

const shortcuts = [
  { action: 'Open Command Palette', keys: ['⌘', 'K'] },
  { action: 'Open Terminal', keys: ['`'] },
  { action: 'Toggle Theme', keys: ['T'] },
  { action: 'Close Modal / Overlay', keys: ['Esc'] },
  { action: 'Show Shortcuts', keys: ['?'] },
  { action: 'Navigate: About', keys: ['1'] },
  { action: 'Navigate: Skills', keys: ['2'] },
  { action: 'Navigate: Projects', keys: ['3'] },
  { action: 'Navigate: Timeline', keys: ['4'] },
  { action: 'Navigate: Learnings', keys: ['5'] },
  { action: 'Navigate: Blog', keys: ['6'] },
  { action: 'Navigate: Contact', keys: ['7'] },
];

export default function KeyboardShortcutsGuide({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="kbd-guide-overlay" onClick={onClose} role="dialog" aria-label="Keyboard shortcuts">
      <div className="kbd-guide-modal" onClick={(e) => e.stopPropagation()}>
        <div className="kbd-guide-header">
          <h3>⌨ Keyboard Shortcuts</h3>
          <button className="terminal-close" onClick={onClose} aria-label="Close shortcuts guide">
            <X size={14} />
          </button>
        </div>
        <div className="kbd-guide-list">
          {shortcuts.map((s) => (
            <div className="kbd-guide-row" key={s.action}>
              <span className="kbd-action">{s.action}</span>
              <span className="kbd-keys">
                {s.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
