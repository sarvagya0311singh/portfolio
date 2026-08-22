import { useCallback, useEffect, useState } from 'react';

/**
 * localStorage access that never throws. Private-mode browsers and disabled
 * storage raise on read/write; every path here is wrapped so the app degrades to
 * in-memory behaviour instead of crashing. Exported standalone for unit tests.
 */
export const safeStorage = {
  get(key: string): string | null {
    try {
      if (typeof window === 'undefined') return null;
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): boolean {
    try {
      if (typeof window === 'undefined') return false;
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string): boolean {
    try {
      if (typeof window === 'undefined') return false;
      window.localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
};

/** JSON-backed localStorage state hook, SSR-safe and throw-safe. */
export function useLocalStorage<T>(key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    const raw = safeStorage.get(key);
    if (raw !== null) {
      try {
        setValue(JSON.parse(raw) as T);
      } catch {
        /* keep initial */
      }
    }
  }, [key]);

  const update = useCallback(
    (next: T) => {
      setValue(next);
      safeStorage.set(key, JSON.stringify(next));
    },
    [key]
  );

  return [value, update];
}
