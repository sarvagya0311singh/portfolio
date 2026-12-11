import { Suspense, useRef } from 'react';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useLocation, useOutlet } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'motion/react';
import { Footer } from './Footer';
import { SkipLink } from './SkipLink';
import { SectionNav } from './SectionNav';
import { Cursor } from './Cursor';
import { Console } from './Console';
import { ScrollTint } from './ScrollTint';
import { AchievementToasts, SoundToggle } from './Extras';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * App shell / layout route. There is no top navbar — navigation is the right-side
 * section rail (home) and in-page scrolling. Provides the LazyMotion feature
 * bundle once, the skip link, the footer, and — on client-side navigation — a
 * scroll reset, focus move to the new page heading, and a short CSS cross-fade.
 *
 * The page transition is a pure CSS keyframe keyed to the pathname, NOT
 * AnimatePresence. A mode="wait" AnimatePresence unmounts the old <main> before
 * mounting the new one, which intermittently leaves the footer with no main above
 * it for a frame — a large, flaky layout shift. A keyed CSS fade never removes the
 * main from the tree, so layout stays stable (CLS 0) while still cross-fading.
 */
export function Shell() {
  const location = useLocation();
  const outlet = useOutlet();
  const reduced = usePrefersReducedMotion();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  // Layout effect, not effect: the scroll reset must land before the browser
  // captures the new page for a view transition, or the morph starts from the
  // old scroll position and then jumps.
  useIsomorphicLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        return;
      }
    }
    // 'instant', not 'auto': 'auto' inherits the page's CSS smooth scrolling, which
    // made every route change glide up from the old position.
    window.scrollTo({ top: 0, behavior: 'instant' });
    mainRef.current?.querySelector<HTMLElement>('h1')?.focus();
  }, [location.pathname, location.hash, reduced]);

  return (
    <LazyMotion features={domAnimation} strict>
      <SkipLink />
      {location.pathname === '/' && <SectionNav />}
      <ScrollTint enabled={location.pathname === '/'} />
      <main
        id="main"
        ref={mainRef}
        key={location.pathname}
        tabIndex={-1}
        className="site-main outline-none"
      >
        {/* The fade runs on this inner wrapper, never on <main>: main is the opaque
            sheet covering the pinned footer, so it must stay fully opaque. */}
        <div className="page-enter">
          <Suspense fallback={null}>{outlet}</Suspense>
        </div>
      </main>
      <Footer />
      <Console />
      <SoundToggle />
      <AchievementToasts />
      <div aria-hidden="true" className="film-grain" />
      <Cursor />
    </LazyMotion>
  );
}
