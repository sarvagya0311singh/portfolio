import { useEffect, useRef, type RefObject } from 'react';
import { useAnimationControls, useInView } from 'motion/react';

/**
 * Drives a one-time scroll entrance without ever hiding prerendered content.
 *
 * SSR and hydration render everything visible (works with JS off, never stuck).
 * After hydration, an element that is still below the fold is set to its
 * `hidden` variant (it is off-screen, so nobody sees the swap); when it scrolls
 * into view it animates to `visible`. Elements already on screen at load are
 * left alone, so there is no flash.
 *
 * (Motion reads `initial` only on mount, so flipping `initial` after hydration,
 * which the old Reveal did, never actually played the entrance.)
 */
export function useEntrance<T extends Element>(margin = '0px 0px -12% 0px') {
  const ref = useRef<T>(null);
  const controls = useAnimationControls();
  const inView = useInView(ref as RefObject<Element>, {
    once: true,
    margin: margin as `${number}px ${number}px ${number}% ${number}px`,
  });
  const armed = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const below = el.getBoundingClientRect().top > window.innerHeight * 0.88;
    if (below) {
      controls.set('hidden');
      armed.current = true;
    }
  }, [controls]);

  useEffect(() => {
    if (inView && armed.current) void controls.start('visible');
  }, [inView, controls]);

  return { ref, controls };
}
