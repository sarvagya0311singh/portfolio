import { Fragment, useEffect, type CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { Button } from '@/components/primitives/Button';
import { Magnetic } from '@/components/primitives/Magnetic';
import { SnookerGame } from '@/components/widgets/SnookerGame';
import { ArrowDown } from '@/components/icons';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const at = (i: number): CSSProperties => ({ '--i': i }) as CSSProperties;

/** Length of the opening (big name → side, table emerges), ms. Mirrors globals.css. */
const INTRO_MS = 2500;

/**
 * First viewport: a dark hall with a real snooker table.
 *
 * Desktop: the name sits in a narrow column on the left; the table takes about
 * three-quarters of the screen on the right, with its controls underneath.
 * Phones: name on top, table and controls below.
 *
 * Opening (CSS, first paint, real page loads only): the name lockup appears
 * large, holds, then shrinks into its column while the table slides in beside it.
 */
export function Hero() {
  const reduced = usePrefersReducedMotion();
  const [first, ...rest] = profile.name.split(' ');
  const roleParts = profile.role.split('×');

  // Once the opening has run, a client-side return to "/" won't replay it.
  useEffect(() => {
    const t = window.setTimeout(
      () => document.documentElement.classList.add('intro-played'),
      reduced ? 0 : INTRO_MS + 300
    );
    return () => clearTimeout(t);
  }, [reduced]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="hero"
      className="hero-hall relative isolate overflow-hidden"
      aria-labelledby="hero-heading"
    >
      <span aria-hidden="true" className="hero-glow" />

      <div className="hero-layout mx-auto w-full max-w-[112rem] px-[var(--spacing-gutter)]">
        <div className="hero-side">
          <div className="hero-title">
            {/* The name is the LCP element: visible from the first paint (the
                opening only transforms it, never hides it). */}
            <h1 id="hero-heading" tabIndex={-1} className="hero-name outline-none">
              <span>{first}</span>
              <span>{rest.join(' ')}</span>
            </h1>
            {/* Role on three lines: the first title, the ×, the second title. */}
            <p className="hero-role">
              {roleParts.map((part, i) => (
                <Fragment key={i}>
                  {i > 0 && (
                    <span className="hero-role__x" aria-hidden="true">
                      ×
                    </span>
                  )}
                  {i > 0 && <span className="sr-only"> and </span>}
                  <span>{part.trim()}</span>
                </Fragment>
              ))}
            </p>
          </div>

          <div className="hero-item hero-actions" style={at(0)}>
            <Magnetic>
              <Button variant="primary" size="md" onClick={() => scrollTo('projects')}>
                See the work
              </Button>
            </Magnetic>
            <Magnetic>
              <Button variant="secondary" size="md" onClick={() => scrollTo('connect')}>
                Get in touch
              </Button>
            </Magnetic>
          </div>

          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="hero-item hero-scroll group"
            style={at(1)}
          >
            <span className="grid h-8 w-8 place-items-center rounded-full border border-hairline-strong transition-[border-color,transform] duration-200 ease-[var(--ease-out-quart)] group-hover:border-fg group-hover:translate-y-0.5">
              <ArrowDown className="text-sm" />
            </span>
            Scroll down
          </button>
        </div>

        <div className="hero-game">
          <SnookerGame />
        </div>
      </div>
    </section>
  );
}
