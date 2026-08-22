import { useEffect, useState } from 'react';
import { profile } from '@/content/profile';
import { ThemeToggle } from '@/components/widgets/ThemeToggle';
import { ArrowUp } from '@/components/icons';
import { formatShortDate } from '@/lib/format';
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
    <span className="tnum" aria-label={`Local time in ${city}`}>
      {time || '––:––:––'} {city}
    </span>
  );
}

export function Footer() {
  const reduced = usePrefersReducedMotion();
  const year = new Date().getFullYear();

  const toTop = () =>
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });

  return (
    <footer
      data-site-footer
      className="border-t border-hairline py-12 font-mono text-xs text-muted"
    >
      <div className="mx-auto grid max-w-[87.5rem] gap-8 px-[var(--spacing-gutter)] md:grid-cols-3">
        <div className="space-y-2">
          <LiveClock />
          <p>
            Built with React, Vite, TypeScript and Tailwind —{' '}
            <a
              href={profile.socials[0]?.href ?? '/'}
              className="underline decoration-hairline-strong hover:text-accent"
            >
              say hello
            </a>
          </p>
          <p className="text-muted">
            v{__GIT_SHA__} · built {formatShortDate(__BUILD_TIME__)}
          </p>
        </div>

        <div className="space-y-2 md:text-center">
          <p className="text-secondary">Elsewhere</p>
          <ul className="space-y-1 md:mx-auto md:inline-block md:text-left">
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="underline decoration-hairline-strong hover:text-accent"
              >
                {profile.email}
              </a>
            </li>
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-hairline-strong hover:text-accent"
                >
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-start gap-4 md:items-end">
          <ThemeToggle />
          <button
            type="button"
            onClick={toTop}
            className="inline-flex items-center gap-1.5 hover:text-fg"
          >
            <ArrowUp className="text-sm" /> Back to top
          </button>
          <p className="text-muted">
            © {year} {profile.name} <span aria-hidden="true">☻</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
