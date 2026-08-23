import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * The Journey centre line: a faint static track with a colourful gradient fill on
 * top whose height grows top→down as you scroll, its tip tracking a reference line
 * in the viewport (so the colour "follows" your scroll and recedes on the way up).
 * Original implementation of that behaviour. The fill is absolutely positioned, so
 * animating its height causes no layout shift. rAF-throttled; reduced-motion shows
 * a full static colour line instead of a scroll-driven one.
 */
export function TimelineLine() {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const fill = fillRef.current;
    if (!wrap || !fill) return;

    if (reduced) {
      fill.style.height = '100%';
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = wrap.getBoundingClientRect();
      // Reference line ~55% down the viewport; the fill tip meets it as you scroll.
      const reference = window.innerHeight * 0.55;
      const px = Math.max(0, Math.min(r.height, reference - r.top));
      fill.style.height = `${px}px`;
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
  }, [reduced]);

  return (
    <span
      ref={wrapRef}
      aria-hidden="true"
      className="absolute bottom-3 left-2 top-3 w-[2px] lg:left-1/2 lg:-translate-x-1/2"
    >
      <span className="absolute inset-0 rounded-full bg-hairline-strong" />
      <span
        ref={fillRef}
        className="absolute inset-x-0 top-0 rounded-full"
        style={{
          height: '0px',
          backgroundImage: 'linear-gradient(to bottom, var(--color-accent), var(--color-info))',
        }}
      />
    </span>
  );
}
