import { Fragment, type CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { Container } from '@/components/primitives/Container';
import { Button } from '@/components/primitives/Button';
import { HeroCanvas } from '@/components/widgets/HeroCanvas';
import { ArrowDown } from '@/components/icons';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const at = (i: number): CSSProperties => ({ '--i': i }) as CSSProperties;

/**
 * First viewport: the lamp-lit table. The name is set huge across two lines in
 * the condensed display face, the rack sits to the right (top band on phones)
 * and breaks shortly after load. Actions sit bottom-left, in the thumb zone.
 */
export function Hero() {
  const reduced = usePrefersReducedMotion();
  const city = profile.location.split(',')[0]?.toUpperCase() ?? '';
  const [first, ...rest] = profile.name.split(' ');
  // "Full Stack Engineer × Game Developer": the × is set in the accent colour.
  const roleParts = profile.role.split('×');

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="hero"
      className="ground-baize felt rail-bottom relative isolate flex min-h-[100svh] flex-col overflow-hidden"
      style={{ '--lamp-x': '62%', '--lamp-y': '30%' } as CSSProperties}
      aria-labelledby="hero-heading"
    >
      <span aria-hidden="true" className="lamp lamp-on" />
      <div className="absolute inset-0 -z-[1]">
        <HeroCanvas />
      </div>

      <Container wide className="flex flex-1 flex-col justify-end pb-12 pt-24 md:pb-16 lg:justify-center lg:pt-28">
        {/* Location stamp: real coordinates, so mono is earned here. */}
        <p className="hero-item font-mono text-xs text-secondary tnum" style={at(0)}>
          <span className="text-fg">{profile.coordinates}</span>
          <span className="mx-2 text-muted" aria-hidden="true">
            /
          </span>
          {city}, India · {profile.timezoneLabel}
        </p>

        {/* The name is the LCP element, so it is never hidden or animated. */}
        <h1
          id="hero-heading"
          tabIndex={-1}
          className="display mt-5 text-display leading-[0.84] text-fg outline-none [text-shadow:0_2px_30px_rgb(6_20_14_/_0.35)]"
        >
          <span className="block">{first}</span>
          <span className="block">{rest.join(' ')}</span>
        </h1>

        <p
          className="hero-item mt-6 max-w-[30ch] text-[clamp(1.25rem,1rem+1vw,1.75rem)] font-semibold leading-snug text-fg"
          style={at(1)}
        >
          {roleParts.map((part, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <span className="px-1 font-display text-[1.3em] font-black leading-none text-accent">
                  ×
                </span>
              )}
              {part.trim()}
            </Fragment>
          ))}
        </p>

        <div className="hero-item mt-9 flex flex-wrap items-center gap-3" style={at(2)}>
          <Button variant="primary" size="lg" onClick={() => scrollTo('projects')}>
            See the work
          </Button>
          <Button variant="secondary" size="lg" onClick={() => scrollTo('connect')}>
            Get in touch
          </Button>
        </div>

        <button
          type="button"
          onClick={() => scrollTo('about')}
          className="hero-item group mt-10 inline-flex min-h-11 w-fit items-center gap-2.5 text-sm font-medium text-secondary transition-colors duration-200 hover:text-fg md:mt-14"
          style={at(3)}
        >
          <span className="grid h-8 w-8 place-items-center rounded-full border border-hairline-strong transition-[border-color,transform] duration-200 ease-[var(--ease-out-quart)] group-hover:border-fg group-hover:translate-y-0.5">
            <ArrowDown className="text-sm" />
          </span>
          Scroll down
        </button>
      </Container>
    </section>
  );
}
