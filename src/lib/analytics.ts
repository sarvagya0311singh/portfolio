/**
 * Privacy-preserving, cookieless analytics stub. Off by default. Enable by setting
 * VITE_ENABLE_ANALYTICS=true and wiring a real, cookieless endpoint here. It stores
 * nothing and identifies no one, so there is nothing to consent to and no banner.
 */
const enabled = import.meta.env.VITE_ENABLE_ANALYTICS === 'true';

export function track(event: string, props?: Record<string, string | number>): void {
  if (!enabled) return;
  // Intentionally a no-op stub. Replace with a cookieless beacon if ever needed.
  if (import.meta.env.DEV) {
    console.debug('[analytics]', event, props ?? {});
  }
}
