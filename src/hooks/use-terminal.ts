import { useState, useCallback, useRef } from 'react';
import { personal, skills, operatingSystems } from '@/data/portfolio';
import { projects } from '@/data/projects';
import { siteConfig, type ThemeName } from '@/lib/site-config';

export interface TerminalLine {
  id: number;
  type: 'input' | 'output' | 'error';
  text: string;
}

let lineId = 0;
function nextId() {
  return ++lineId;
}

const COMMANDS = [
  'help',
  'about',
  'projects',
  'skills',
  'clear',
  'theme',
  'contact',
  'resume',
  'neofetch',
  'whoami',
  'history',
  'ls',
  'pwd',
  'cat',
  'echo',
  'uname',
  'uptime',
  'matrix',
  'sudo',
];

function formatOutput(lines: string[], type: 'output' | 'error' = 'output'): TerminalLine[] {
  return lines.map((text) => ({ id: nextId(), type, text }));
}

function executeCommand(
  raw: string,
  history: string[],
  setTheme?: (t: ThemeName) => void,
): TerminalLine[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  switch (cmd) {
    case 'help':
      return formatOutput([
        '',
        'Available commands:',
        '',
        '  help          Show this help message',
        '  about         About Abdallah Zaid',
        '  projects      List all projects',
        '  skills        Show technical skills',
        '  contact       Contact information',
        '  resume        Download resume',
        '  neofetch      System information',
        '  whoami        Who are you?',
        '  uname         System details',
        '  uptime        Site uptime',
        '  pwd           Print working directory',
        '  ls            List directory contents',
        '  cat <file>    Read a file',
        '  echo <text>   Print text',
        '  theme <name>  Switch theme (catppuccin|gruvbox|tokyo-night)',
        '  clear         Clear terminal',
        '  history       Show command history',
        '  matrix        Toggle matrix rain',
        '',
      ]);

    case 'about':
      return formatOutput([
        '',
        `  ${personal.name}`,
        `  ${personal.headline}`,
        '',
        `  ${personal.bio}`,
        '',
        `  Location: ${personal.location}`,
        `  Email: ${personal.email}`,
        '',
      ]);

    case 'projects':
      return formatOutput([
        '',
        ...projects.map(
          (p) =>
            `  ${p.index.padEnd(28)} ${p.name.padEnd(24)} [${p.language}]`,
        ),
        '',
        `  Total: ${projects.length} projects`,
        '',
      ]);

    case 'skills':
      return formatOutput([
        '',
        '  Languages:',
        ...skills
          .filter((s) => s.category === 'language')
          .map((s) => `    ${s.name.padEnd(12)} ${'█'.repeat(Math.round(s.level / 5))} ${s.level}%`),
        '',
        '  Frontend:',
        ...skills
          .filter((s) => s.category === 'frontend')
          .map((s) => `    ${s.name.padEnd(12)} ${'█'.repeat(Math.round(s.level / 5))} ${s.level}%`),
        '',
        '  Tools:',
        ...skills
          .filter((s) => s.category === 'tools')
          .map((s) => `    ${s.name.padEnd(12)} ${'█'.repeat(Math.round(s.level / 5))} ${s.level}%`),
        '',
        '  Operating Systems:',
        ...operatingSystems.map((os) => `    ${os.name}${os.level ? ` (${os.level})` : ''}`),
        '',
      ]);

    case 'contact':
      return formatOutput([
        '',
        `  Email:    ${personal.email}`,
        `  GitHub:   ${siteConfig.github}`,
        `  LinkedIn: ${siteConfig.linkedin}`,
        '',
      ]);

    case 'resume':
      return formatOutput([
        '',
        `  Downloading resume... ${siteConfig.resumeUrl}`,
        '  (Opening in new tab)',
        '',
      ]);

    case 'neofetch':
      return formatOutput([
        '',
        '       ████████        abdallah@portfolio',
        '     ██        ██      ──────────────────',
        '    ██  ████  ████     OS: Portfolio Web App',
        '    ██  ████  ████     Host: Vite + React + TypeScript',
        '    ██  ████  ████     Shell: zsh 5.9 (x86_64)',
        '     ██        ██      Languages: C, C++, JS, TS, Python',
        '       ████████        Editor: Neovim',
        '                       Terminal: Portfolio CLI',
        '                       Theme: Catppuccin Mocha',
        '',
        '  ■ ■ ■ ■ ■ ■ ■ ■',
        '',
      ]);

    case 'whoami':
      return formatOutput([
        '',
        `  guest@portfolio — visiting ${personal.shortName}'s workspace`,
        '',
      ]);

    case 'uname':
      return formatOutput([
        '',
        '  Linux portfolio 6.10.0-portfolio x86_64 GNU/Linux',
        '',
      ]);

    case 'uptime':
      return formatOutput([
        '',
        `  ${new Date().toLocaleTimeString()} — up since page load`,
        '',
      ]);

    case 'pwd':
      return formatOutput(['', '  /home/abdallah/portfolio', '']);

    case 'ls':
      return formatOutput([
        '',
        '  about/    projects/    skills/    contact/',
        '  resume    blog/        learnings/ timeline/',
        '',
      ]);

    case 'cat':
      if (args[0] === 'README.md') {
        return formatOutput([
          '',
          '  # Abdallah Zaid Portfolio',
          '',
          '  Full-stack developer and low-level systems builder.',
          '  Built with React, Vite, TypeScript, and Tailwind CSS.',
          '',
          '  $ node_modules/.bin/vite',
          '',
        ]);
      }
      return formatOutput([`cat: ${args[0] || '<file>'}: No such file or directory`], 'error');

    case 'echo':
      return formatOutput(['', `  ${args.join(' ')}`, '']);

    case 'history':
      return formatOutput([
        '',
        ...history.map((h, i) => `  ${(i + 1).toString().padStart(4)}  ${h}`),
        '',
      ]);

    case 'theme':
      if (args[0] && ['catppuccin', 'gruvbox', 'tokyo-night'].includes(args[0])) {
        if (setTheme) setTheme(args[0] as ThemeName);
        return formatOutput([``, `  Theme changed to ${args[0]}`, '']);
      }
      return formatOutput([
        '',
        '  Usage: theme <catppuccin|gruvbox|tokyo-night>',
        '',
      ]);

    case 'matrix':
      return formatOutput(['', '  Matrix mode toggled.', '']);

    case 'sudo':
      return formatOutput(
        [
          '',
          '  [sudo] password for guest:',
          '  Nice try. This incident will be reported.',
          '',
        ],
        'error',
      );

    default:
      return formatOutput(
        [`  bash: ${cmd}: command not found. Type 'help' for available commands.`],
        'error',
      );
  }
}

export function useTerminal(setTheme?: (t: ThemeName) => void) {
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: nextId(), type: 'output', text: '' },
    { id: nextId(), type: 'output', text: '  Welcome to Abdallah Zaid\'s portfolio terminal.' },
    { id: nextId(), type: 'output', text: '  Type "help" to see available commands.' },
    { id: nextId(), type: 'output', text: '' },
  ]);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showMatrix, setShowMatrix] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const submitCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      const promptLine: TerminalLine = {
        id: nextId(),
        type: 'input',
        text: `guest@portfolio:~$ ${trimmed}`,
      };

      if (trimmed.toLowerCase() === 'matrix') {
        setShowMatrix((prev) => !prev);
      }

      const output = executeCommand(trimmed, cmdHistory, setTheme);

      setLines((prev) => [...prev, promptLine, ...output]);
      setCmdHistory((prev) => (trimmed ? [...prev, trimmed] : prev));
      setHistoryIndex(-1);
      setInput('');
    },
    [cmdHistory, setTheme],
  );

  const navigateHistory = useCallback(
    (direction: 'up' | 'down') => {
      if (cmdHistory.length === 0) return;
      const newIdx =
        direction === 'up'
          ? Math.min(historyIndex + 1, cmdHistory.length - 1)
          : Math.max(historyIndex - 1, -1);
      setHistoryIndex(newIdx);
      setInput(newIdx >= 0 ? cmdHistory[cmdHistory.length - 1 - newIdx] : '');
    },
    [cmdHistory, historyIndex],
  );

  const clearTerminal = useCallback(() => {
    setLines([]);
  }, []);

  return {
    lines,
    input,
    setInput,
    submitCommand,
    navigateHistory,
    clearTerminal,
    showMatrix,
    inputRef,
    cmdHistory,
  };
}
