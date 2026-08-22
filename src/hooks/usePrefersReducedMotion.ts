import { useMediaQuery } from './useMediaQuery';

/** True when the user has asked for reduced motion. First-class, not an afterthought. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
