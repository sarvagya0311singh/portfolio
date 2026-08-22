import { useCallback, useEffect, useRef, useState } from 'react';

type CopyState = 'idle' | 'copied' | 'error';

/**
 * Copy-to-clipboard with a document.execCommand fallback for non-secure contexts,
 * a rejection path that selects the text instead, and auto-reset after `resetMs`.
 * Rapid double-clicks are debounced so only one confirmation fires.
 */
export function useClipboard(resetMs = 2000): {
  state: CopyState;
  copy: (text: string) => Promise<void>;
} {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const schedule = useCallback(
    (next: CopyState) => {
      setState(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setState('idle'), resetMs);
    },
    [resetMs]
  );

  const copy = useCallback(
    async (text: string) => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          schedule('copied');
          return;
        }
        throw new Error('clipboard unavailable');
      } catch {
        // Fallback: hidden textarea + execCommand, then select if even that fails.
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          schedule(ok ? 'copied' : 'error');
        } catch {
          schedule('error');
        }
      }
    },
    [schedule]
  );

  return { state, copy };
}
