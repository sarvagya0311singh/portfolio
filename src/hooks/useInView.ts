import { useEffect, useRef, useState } from 'react';

/**
 * Fires once when an element scrolls into view. Falls back to `true` immediately
 * if IntersectionObserver is unavailable, so content is never gated behind it.
 */
export function useInView<T extends HTMLElement>(
  options: IntersectionObserverInit = { rootMargin: '-10% 0px' }
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, options);
    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [ref, inView];
}
