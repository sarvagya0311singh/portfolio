import { useEffect, useLayoutEffect } from 'react';

/**
 * useLayoutEffect on the client (runs before paint, so animation setup causes no
 * visible flash), a no-op useEffect on the server (avoids the SSR warning).
 */
export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;
