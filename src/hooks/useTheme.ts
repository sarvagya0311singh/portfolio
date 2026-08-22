import { useCallback, useEffect, useState } from 'react';
import { safeStorage } from './useLocalStorage';

export type ThemeChoice = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const KEY = 'sarvagya:theme';
const CHOICES: ThemeChoice[] = ['system', 'light', 'dark'];

function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readChoice(): ThemeChoice {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme-choice');
    if (attr === 'light' || attr === 'dark' || attr === 'system') return attr;
  }
  const stored = safeStorage.get(KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  return 'dark';
}

function apply(choice: ThemeChoice): ResolvedTheme {
  const resolved: ResolvedTheme = choice === 'system' ? systemTheme() : choice;
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-choice', choice);
  }
  return resolved;
}

export function useTheme(): {
  choice: ThemeChoice;
  resolved: ResolvedTheme;
  setChoice: (c: ThemeChoice) => void;
  cycle: () => void;
} {
  const [choice, setChoiceState] = useState<ThemeChoice>('system');
  const [resolved, setResolved] = useState<ResolvedTheme>('dark');

  // Sync from what the inline script already applied, after mount.
  useEffect(() => {
    const c = readChoice();
    setChoiceState(c);
    setResolved(c === 'system' ? systemTheme() : c);
  }, []);

  // Live-follow the OS while in system mode.
  useEffect(() => {
    if (choice !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setResolved(apply('system'));
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [choice]);

  const setChoice = useCallback((c: ThemeChoice) => {
    setChoiceState(c);
    setResolved(apply(c));
    safeStorage.set(KEY, c);
  }, []);

  const cycle = useCallback(() => {
    setChoiceState((prev) => {
      const next = CHOICES[(CHOICES.indexOf(prev) + 1) % CHOICES.length] ?? 'system';
      setResolved(apply(next));
      safeStorage.set(KEY, next);
      return next;
    });
  }, []);

  return { choice, resolved, setChoice, cycle };
}
