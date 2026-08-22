import { useEffect, useState } from 'react';

export interface HeaderState {
  /** Past the initial reveal threshold (header may show a background). */
  scrolled: boolean;
  /** Hidden because the user is scrolling down; revealed on scroll up. */
  hidden: boolean;
}

/**
 * Scroll-driven header state, throttled with requestAnimationFrame rather than a
 * raw scroll listener. Reveals on scroll-up, hides on scroll-down past `revealAt`.
 */
export function useHeaderVisibility(revealAt = 64): HeaderState {
  const [state, setState] = useState<HeaderState>({ scrolled: false, hidden: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let last = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const goingDown = y > last && y > revealAt * 2;
      const delta = Math.abs(y - last);
      setState((prev) => {
        const scrolled = y > revealAt;
        // Ignore sub-pixel jitter; only flip on a meaningful move.
        const hidden = delta < 6 ? prev.hidden : goingDown;
        if (prev.scrolled === scrolled && prev.hidden === hidden) return prev;
        return { scrolled, hidden };
      });
      last = y;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [revealAt]);

  return state;
}
