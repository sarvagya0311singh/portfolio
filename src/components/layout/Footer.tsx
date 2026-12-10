import { useEffect, useState, type CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { ArrowUp } from '@/components/icons';
import { Ticker } from './Ticker';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

function LiveClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: profile.timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const city = profile.location.split(',')[0] ?? profile.location;
  return (
    <span className="font-mono tnum" aria-label={`Local time in ${city}`}>
      {time || '––:––:––'} <span className="font-sans text-muted">{city}</span>
    </span>
  );
}

const footLink =
  'inline-flex min-h-11 items-center text-secondary underline decoration-transparent decoration-2 underline-offset-[5px] transition-[color,text-decoration-color] duration-200 hover:text-fg hover:decoration-[var(--ball-yellow)]';

/** The black ball: last colour on the table, and the foot of every page. */
export function Footer() {
  const reduced = usePrefersReducedMotion();
  const year = new Date().getFullYear();

  const toTop = () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });

  return (
    <footer data-site-footer className="site-footer overflow-hidden bg-[var(--hall-deep)] text-sm text-secondary">
      <Ticker />
      <div className="mx-auto grid max-w-[87.5rem] items-start gap-8 px-[var(--spacing-gutter)] pt-12 md:grid-cols-3">
        <div className="flex min-h-11 items-center gap-3">
          <span
            aria-hidden="true"
            className="ball h-5 w-5"
            style={{ '--ball': 'var(--ball-black)' } as CSSProperties}
          />
          <LiveClock />
        </div>

        <div className="md:text-center">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Elsewhere</p>
          <ul className="mt-1 flex flex-wrap gap-x-5 md:justify-center">
            <li>
              <a href={`mailto:${profile.email}`} className={footLink}>
                {profile.email}
              </a>
            </li>
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className={footLink}>
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-start gap-1 md:items-end">
          <button
            type="button"
            onClick={toTop}
            className="group inline-flex min-h-11 items-center gap-2 font-semibold text-fg"
          >
            <ArrowUp className="transition-transform duration-200 ease-[var(--ease-out-quart)] group-hover:-translate-y-0.5" />
            Back to top
          </button>
          <p className="text-muted">
            © {year} {profile.name} <span aria-hidden="true">☻</span>
          </p>
        </div>
      </div>

      {/* The sign-off: the name set across the full width, like lettering on the
          wall of the hall. Decorative; the name is already in the page heading. */}
      <p
        aria-hidden="true"
        className="display mt-10 select-none whitespace-nowrap px-[var(--spacing-gutter)] text-center text-[14vw] leading-[0.78] text-[rgb(244_237_218_/_0.07)]"
      >
        {profile.name}
      </p>
    </footer>
  );
}
