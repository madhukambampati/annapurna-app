import { useCallback, useState } from 'react';
import { storage, STORAGE_KEYS } from './storage';
import { useMediaQuery } from './useMediaQuery';

export type Theme = 'light' | 'dark';

const stored = (): Theme | null => {
  const v = storage.get(STORAGE_KEYS.theme);
  return v === 'light' || v === 'dark' ? v : null;
};

/** The active theme: the learner's choice, otherwise the system setting. */
export function useTheme(): [Theme, () => void] {
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const [choice, setChoice] = useState<Theme | null>(stored);
  const theme: Theme = choice ?? (systemDark ? 'dark' : 'light');
  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    storage.set(STORAGE_KEYS.theme, next);
    document.documentElement.dataset.theme = next;
    setChoice(next);
  }, [theme]);
  return [theme, toggle];
}
