import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/cn';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'connect', label: 'Connect' },
];

/**
 * A thin right-side rail with one segment per section. As you scroll through a
 * section its segment fills top→bottom; passed sections read full, upcoming ones
 * empty, and the label of the current section is shown. rAF-throttled; fills are
 * driven directly on refs so scrolling doesn't re-render React each frame.
 */
export function SectionNav() {
  // -1 means "above the first section" (the hero) — no segment is active and no
  // label is shown until you actually scroll into a section.
  const [active, setActive] = useState(-1);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const ref = window.scrollY + window.innerHeight * 0.35;
      // At the very bottom of the page the reference line can't reach the end of
      // the last (short) section, so force everything complete when bottomed out.
      const doc = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 4;
      let current = -1;
      for (let i = 0; i < SECTIONS.length; i += 1) {
        const el = document.getElementById(SECTIONS[i]!.id);
        const fill = fillRefs.current[i];
        if (!el) continue;
        const top = el.offsetTop;
        const h = el.offsetHeight || 1;
        const p = atBottom ? 1 : Math.max(0, Math.min(1, (ref - top) / h));
        if (fill) fill.style.transform = `scaleX(${p})`;
        if (top <= ref) current = i;
      }
      if (atBottom) current = SECTIONS.length - 1;
      setActive((prev) => (prev === current ? prev : current));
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

  return (
    <nav
      aria-label="Sections"
      className="fixed right-0.5 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
    >
      <ul className="flex flex-col">
        {SECTIONS.map((s, i) => {
          const isActive = active === i;
          return (
            <li key={s.id} className="group relative flex items-center justify-end">
              {/* label sits fully to the LEFT of the bar (right-full) so they never overlap */}
              <span
                className={cn(
                  'pointer-events-none absolute right-full mr-[3px] whitespace-nowrap font-mono text-[0.6875rem] uppercase tracking-[0.16em] transition-opacity duration-200',
                  isActive
                    ? 'text-accent opacity-100'
                    : 'text-secondary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                )}
              >
                {s.label}
              </span>
              <button
                type="button"
                onClick={() => go(s.id)}
                aria-label={`Go to ${s.label}`}
                aria-current={isActive ? 'true' : undefined}
                className="grid min-h-[16px] min-w-[44px] place-items-center rounded-md transition-colors hover:bg-elevated/60"
              >
                {/* Inactive segments are thin hairlines; the active one grows thick
                    (and slightly wider) as its fill sweeps left→right. */}
                <span
                  className={cn(
                    'relative block overflow-hidden rounded-full bg-hairline-strong transition-all duration-300 ease-out group-hover:h-1.5',
                    isActive ? 'h-[7px] w-11' : 'h-[3px] w-9'
                  )}
                >
                  <span
                    ref={(el) => {
                      fillRefs.current[i] = el;
                    }}
                    className="absolute inset-0 origin-left rounded-full bg-accent"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
