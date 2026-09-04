import { useState, useEffect, useCallback } from 'react';
import { themes, type ThemeName } from '@/lib/site-config';

const STORAGE_KEY = 'abdalla-theme';

function getInitialTheme(): ThemeName {
  if (typeof window === 'undefined') return 'catppuccin';
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in themes) return stored as ThemeName;
  } catch { /* ignore */ }
  return 'catppuccin';
}

function applyTheme(name: ThemeName) {
  const t = themes[name];
  const root = document.documentElement;
  root.style.setProperty('--bg', t.background);
  root.style.setProperty('--surface', t.surface);
  root.style.setProperty('--surface-alt', t.surfaceAlt);
  root.style.setProperty('--border', t.border);
  root.style.setProperty('--text', t.text);
  root.style.setProperty('--text-muted', t.textMuted);
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--accent-alt', t.accentAlt);
  root.style.setProperty('--keyword', t.keyword);
  root.style.setProperty('--string', t.string);
  root.style.setProperty('--comment', t.comment);
  root.style.setProperty('--error', t.error);
  root.style.setProperty('--warning', t.warning);
  root.style.setProperty('--success', t.success);
  root.setAttribute('data-theme', name);
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeName>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch { /* ignore */ }
  }, [theme]);

  const setTheme = useCallback((name: ThemeName) => {
    setThemeState(name);
  }, []);

  const cycleTheme = useCallback(() => {
    const keys = Object.keys(themes) as ThemeName[];
    const idx = keys.indexOf(theme);
    setThemeState(keys[(idx + 1) % keys.length]);
  }, [theme]);

  return { theme, setTheme, cycleTheme, themes };
}
