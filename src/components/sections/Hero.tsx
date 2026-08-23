import { type CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { Container } from '@/components/primitives/Container';
import { Button } from '@/components/primitives/Button';
import { HeroCanvas } from '@/components/widgets/HeroCanvas';
import { ArrowDown } from '@/components/icons';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const at = (i: number): CSSProperties => ({ '--i': i }) as CSSProperties;

export function Hero() {
  const reduced = usePrefersReducedMotion();
  const city = profile.location.split(',')[0]?.toUpperCase() ?? '';

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden py-20"
      aria-labelledby="hero-heading"
    >
      {/* Interactive constellation backdrop (skipped under reduced-motion). */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-70">
        <HeroCanvas />
      </div>
      {/* Vignette so the type stays readable over the canvas. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(120% 90% at 20% 40%, transparent 40%, var(--color-canvas) 92%)',
        }}
      />

      {/* Left-edge vertical label, jcedrik-style. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2 top-1/2 hidden -translate-y-1/2 -rotate-90 font-mono text-[0.625rem] uppercase tracking-[0.4em] text-muted md:block"
      >
        Portfolio
      </span>

      <Container wide>
        <div>
          {/* Geographic coordinate stamp — a small technical "location readout". */}
          <div
            className="hero-item inline-flex flex-col gap-1 border-l-2 pl-3 font-mono uppercase"
            style={{
              ...at(0),
              borderColor: 'color-mix(in srgb, var(--color-accent) 60%, transparent)',
            }}
          >
            <span className="flex items-center gap-2 text-xs tracking-[0.22em] text-secondary tnum">
              <span className="text-accent">◆</span>
              {profile.coordinates}
            </span>
            <span className="text-[0.6875rem] tracking-[0.18em] text-muted">
              {city}, India <span className="text-hairline-strong">·</span> {profile.timezoneLabel}
            </span>
          </div>

          {/* Name = the intro and the LCP element; intentionally not animated. */}
          <h1
            id="hero-heading"
            tabIndex={-1}
            className="mt-5 text-display font-semibold leading-[0.98] tracking-[-0.03em] text-balance outline-none"
          >
            {profile.name}
          </h1>

          <p
            className="hero-item mt-5 font-mono text-base uppercase tracking-[0.16em] text-accent sm:text-xl sm:tracking-[0.2em]"
            style={at(1)}
          >
            {profile.role}
          </p>

          <div className="hero-item mt-8 flex flex-wrap items-center gap-3" style={at(2)}>
            <Button variant="primary" size="lg" onClick={() => scrollTo('projects')}>
              See the work
            </Button>
            <Button variant="secondary" size="lg" onClick={() => scrollTo('connect')}>
              Get in touch
            </Button>
          </div>
        </div>
      </Container>

      <Container wide>
        <button
          type="button"
          onClick={() => scrollTo('about')}
          className="mt-16 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted transition-colors hover:text-fg"
        >
          <ArrowDown className={reduced ? 'text-sm' : 'animate-bounce text-sm'} />
          Scroll down
        </button>
      </Container>
    </section>
  );
}
