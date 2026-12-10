import { useEffect, useState, type CSSProperties } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/cn';

const SECTIONS = [
  { id: 'about', label: 'About', ball: 'var(--ball-yellow)' },
  { id: 'journey', label: 'Journey', ball: 'var(--ball-green)' },
  { id: 'projects', label: 'Projects', ball: 'var(--ball-brown)' },
  { id: 'skills', label: 'Skills', ball: 'var(--ball-blue)' },
  { id: 'connect', label: 'Connect', ball: 'var(--ball-pink)' },
];

/**
 * Section navigation as the colours, potted in order. Passed sections read as
 * filled balls, upcoming ones as rings, the current one is larger and named.
 *
 * - xl and up: a vertical rail on the right edge.
 * - below xl: a compact bar at the bottom (thumb zone) that appears once you
 *   leave the hero and steps aside over the footer.
 *
 * One rAF-throttled scroll pass; React re-renders only when the section changes.
 */
export function SectionNav() {
  // -1 = still in the hero.
  const [active, setActive] = useState(-1);
  const [atFooter, setAtFooter] = useState(false);
  // The mobile bar steps out of the way while you read downward and comes back
  // the moment you scroll up (the gesture of someone looking for somewhere to go).
  const [readingDown, setReadingDown] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) > 6) {
        const down = dy > 0;
        setReadingDown((prev) => (prev === down ? prev : down));
        lastY = y;
      }
      const ref = window.scrollY + window.innerHeight * 0.4;
      const doc = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 4;
      let current = -1;
      for (let i = 0; i < SECTIONS.length; i += 1) {
        const el = document.getElementById(SECTIONS[i]!.id);
        if (el && el.offsetTop <= ref) current = i;
      }
      if (atBottom) current = SECTIONS.length - 1;
      // The footer is pinned under the page (sticky reveal), so "at the footer"
      // means the bottom of <main> has scrolled up into view.
      const main = document.getElementById('main');
      const footerIn = main ? main.getBoundingClientRect().bottom < window.innerHeight - 40 : false;
      setActive((prev) => (prev === current ? prev : current));
      setAtFooter((prev) => (prev === footerIn ? prev : footerIn));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  const current = SECTIONS[active];
  const barShown = active >= 0 && !atFooter && !readingDown;

  return (
    <>
      {/* Desktop rail */}
      <nav
        aria-label="Sections"
        className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
      >
        <ul className="flex flex-col items-end">
          {SECTIONS.map((s, i) => {
            const isActive = active === i;
            const passed = i < active;
            return (
              <li key={s.id} className="group relative flex items-center justify-end">
                <span
                  className={cn(
                    'pointer-events-none absolute right-full mr-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] transition-[opacity,transform] duration-200 ease-[var(--ease-out-quart)]',
                    isActive
                      ? 'bg-[var(--hall-deep)] text-ivory opacity-100'
                      : 'translate-x-1 bg-[var(--hall-deep)] text-ivory opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100'
                  )}
                >
                  {s.label}
                </span>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-label={`Go to ${s.label}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="grid h-8 w-11 place-items-center transition-transform duration-150 ease-[var(--ease-out-quart)] active:scale-90"
                >
                  <span
                    className={cn(
                      'ball transition-transform duration-300 ease-[var(--ease-out-expo)]',
                      isActive || passed ? '' : 'ball--hollow',
                      'h-3.5 w-3.5',
                      isActive ? 'scale-[1.45]' : 'group-hover:scale-125'
                    )}
                    style={{ '--ball': s.ball } as CSSProperties}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile / tablet bar */}
      <nav
        aria-label="Sections"
        className={cn(
          'fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 transition-[opacity,transform] ease-[var(--ease-out-quart)] motion-reduce:transition-opacity xl:hidden',
          barShown
            ? 'translate-y-0 opacity-100 duration-[260ms]'
            : 'pointer-events-none translate-y-[140%] opacity-0 duration-[180ms] motion-reduce:translate-y-0'
        )}
        aria-hidden={!barShown || undefined}
      >
        <div className="flex items-center gap-1 rounded-full bg-[var(--hall-deep)] py-1 pl-1 pr-4 shadow-[0_12px_30px_-10px_rgb(0_0_0_/_0.7)] ring-1 ring-[rgb(244_237_218_/_0.12)]">
          <ul className="flex items-center">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  tabIndex={barShown ? 0 : -1}
                  aria-label={`Go to ${s.label}`}
                  aria-current={active === i ? 'true' : undefined}
                  className="grid h-11 w-10 place-items-center transition-transform duration-150 ease-[var(--ease-out-quart)] active:scale-90"
                >
                  <span
                    className={cn(
                      'ball h-3.5 w-3.5 transition-transform duration-300 ease-[var(--ease-out-expo)]',
                      i > active && 'ball--hollow',
                      active === i && 'scale-[1.4]'
                    )}
                    style={{ '--ball': s.ball } as CSSProperties}
                  />
                </button>
              </li>
            ))}
          </ul>
          <span className="min-w-[4.5rem] text-xs font-bold uppercase tracking-[0.1em] text-ivory" aria-hidden="true">
            {current?.label ?? ''}
          </span>
        </div>
      </nav>
    </>
  );
}
