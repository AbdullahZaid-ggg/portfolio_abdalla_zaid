export const siteConfig = {
  name: 'Abdallah Zaid',
  title: 'Abdallah Zaid — Systems & Software Engineer',
  description:
    'Full-stack developer and low-level systems builder. Portfolio showcasing C/C++, React, Linux, and terminal engineering projects.',
  url: 'https://portfolio-abdalla-zaid.vercel.app',
  email: 'abdallazeed3@gmail.com',
  github: 'https://github.com/AbdullahZaid-ggg',
  linkedin: 'https://www.linkedin.com/in/abdalla-zaid-81926439b',
  resumeUrl: '/HAAT_CV.pdf',
  ogImage: '/og-image.png',
  author: 'Abdallah Ibrahim Zaid',
  keywords: [
    'portfolio',
    'software engineer',
    'systems programmer',
    'C++',
    'C',
    'React',
    'Linux',
    'full-stack developer',
    'terminal',
    'TUI',
    'embedded',
    'ESP32',
  ],
} as const;

export type ThemeName = 'catppuccin' | 'gruvbox' | 'tokyo-night';

export const themes: Record<
  ThemeName,
  {
    label: string;
    background: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    text: string;
    textMuted: string;
    accent: string;
    accentAlt: string;
    keyword: string;
    string: string;
    comment: string;
    error: string;
    warning: string;
    success: string;
  }
> = {
  catppuccin: {
    label: 'Catppuccin Mocha',
    background: '#1e1e2e',
    surface: '#181825',
    surfaceAlt: '#11111b',
    border: '#313244',
    text: '#cdd6f4',
    textMuted: '#6c7086',
    accent: '#a6e3a1',
    accentAlt: '#89dceb',
    keyword: '#cba6f7',
    string: '#a6e3a1',
    comment: '#6c7086',
    error: '#f38ba8',
    warning: '#fab387',
    success: '#a6e3a1',
  },
  gruvbox: {
    label: 'Gruvbox Dark',
    background: '#282828',
    surface: '#3c3836',
    surfaceAlt: '#1d2021',
    border: '#504945',
    text: '#ebdbb2',
    textMuted: '#928374',
    accent: '#b8bb26',
    accentAlt: '#83a598',
    keyword: '#d3869b',
    string: '#b8bb26',
    comment: '#928374',
    error: '#fb4934',
    warning: '#fabd2f',
    success: '#b8bb26',
  },
  'tokyo-night': {
    label: 'Tokyo Night',
    background: '#1a1b26',
    surface: '#24283b',
    surfaceAlt: '#16161e',
    border: '#3b4261',
    text: '#c0caf5',
    textMuted: '#565f89',
    accent: '#9ece6a',
    accentAlt: '#7dcfff',
    keyword: '#bb9af7',
    string: '#9ece6a',
    comment: '#565f89',
    error: '#f7768e',
    warning: '#e0af68',
    success: '#9ece6a',
  },
};

export const terminalCommands = [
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
] as const;
