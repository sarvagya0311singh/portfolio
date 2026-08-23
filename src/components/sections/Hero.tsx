import { useState, type CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { Container } from '@/components/primitives/Container';
import { Button } from '@/components/primitives/Button';
import { StatusPill } from '@/components/widgets/StatusPill';
import { ArrowDown } from '@/components/icons';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** Stagger index → CSS custom property consumed by the `.hero-item` animation. */
const at = (i: number): CSSProperties => ({ '--i': i }) as CSSProperties;

export function Hero() {
  const reduced = usePrefersReducedMotion();

  const scrollToWork = () => {
    document.getElementById('work')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="hero"
      className="flex min-h-[calc(100svh-4rem)] flex-col justify-center py-20"
      aria-labelledby="hero-heading"
    >
      <Container wide>
        <div>
          {/*
            The name is the intro and the LCP element — prerendered and intentionally
            NOT animated, so it paints at FCP. The designation and the rest carry the
            entrance.
          */}
          <h1
            id="hero-heading"
            tabIndex={-1}
            className="text-display font-semibold leading-[1.0] tracking-[-0.03em] text-balance outline-none"
          >
            {profile.name}
          </h1>

          <p
            className="hero-item mt-4 text-h3 font-normal text-secondary"
            style={at(0)}
          >
            {profile.role}
          </p>

          <div className="hero-item mt-8" style={at(1)}>
            <StatusPill />
          </div>

          <div className="hero-item mt-9 flex flex-wrap items-center gap-3" style={at(2)}>
            <Button variant="primary" size="lg" onClick={scrollToWork}>
              See the work
            </Button>
            <Button href={profile.resumePdf} external variant="secondary" size="lg">
              Download résumé
            </Button>
          </div>
        </div>
      </Container>

      <ScrollAffordance />
    </section>
  );
}

function ScrollAffordance() {
  const [visible, setVisible] = useState(true);
  useIsomorphicLayoutEffect(() => {
    const onScroll = () => setVisible(window.scrollY < 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Container wide>
      <div
        className={`mt-16 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted transition-opacity duration-500 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <ArrowDown className="animate-bounce text-sm" />
        Scroll
      </div>
    </Container>
  );
}
