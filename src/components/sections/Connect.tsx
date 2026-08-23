import { useState } from 'react';
import { profile } from '@/content/profile';
import { Container } from '@/components/primitives/Container';
import { Copy, Check, ArrowUpRight, Download } from '@/components/icons';
import { useClipboard } from '@/hooks/useClipboard';
import { cn } from '@/lib/cn';

export function Connect() {
  const { state, copy } = useClipboard();
  const [phoneShown, setPhoneShown] = useState(false);

  return (
    <section id="connect" className="border-t border-hairline py-24 md:py-40 scroll-mt-24">
      <Container wide>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          <span className="text-accent">05</span> — Let&apos;s Connect
        </p>

        <h2 className="mt-6 max-w-[14ch] text-h1 font-semibold leading-[1.02] tracking-[-0.03em]">
          Let&apos;s build something.
        </h2>

        <p className="mt-5 max-w-[52ch] text-lead text-secondary text-pretty">{profile.connectLine}</p>

        {/* Big email + copy */}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="font-mono text-[clamp(1.375rem,1rem+2.4vw,2.5rem)] font-medium tracking-[-0.01em] text-fg transition-colors hover:text-accent"
          >
            {profile.email}
          </a>
          <button
            type="button"
            onClick={() => void copy(profile.email)}
            aria-label="Copy email address"
            className={cn(
              'inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 font-mono text-xs transition-colors hover:border-accent hover:text-accent',
              state === 'copied' && 'border-accent text-accent'
            )}
          >
            {state === 'copied' ? <Check /> : <Copy />}
            {state === 'copied' ? 'Copied' : state === 'error' ? 'Press ⌘C' : 'Copy'}
          </button>
          <span aria-live="polite" className="sr-only">
            {state === 'copied' ? 'Email address copied to clipboard' : ''}
          </span>
        </div>

        {/* Links row */}
        <ul className="mt-10 grid gap-px overflow-hidden rounded-xl border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-4">
          {profile.socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-center justify-between gap-3 bg-canvas p-5 transition-colors hover:bg-elevated"
              >
                <span>
                  <span className="block font-mono text-xs uppercase tracking-wide text-muted">
                    {s.label}
                  </span>
                  <span className="mt-0.5 block text-sm text-fg group-hover:text-accent">
                    @{s.handle}
                  </span>
                </span>
                <ArrowUpRight className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}

          <li>
            <a
              href={`mailto:${profile.email}`}
              className="group flex h-full items-center justify-between gap-3 bg-canvas p-5 transition-colors hover:bg-elevated"
            >
              <span>
                <span className="block font-mono text-xs uppercase tracking-wide text-muted">
                  Email
                </span>
                <span className="mt-0.5 block text-sm text-fg group-hover:text-accent">
                  Say hello
                </span>
              </span>
            </a>
          </li>

          <li>
            <a
              href={profile.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full items-center justify-between gap-3 bg-canvas p-5 transition-colors hover:bg-elevated"
            >
              <span>
                <span className="block font-mono text-xs uppercase tracking-wide text-muted">
                  Résumé
                </span>
                <span className="mt-0.5 block text-sm text-fg group-hover:text-accent">
                  Download PDF
                </span>
              </span>
              <Download className="text-muted transition-colors group-hover:text-accent" />
            </a>
          </li>
        </ul>

        {profile.phone && (
          <div className="mt-8">
            {phoneShown ? (
              <a
                href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}
                className="font-mono text-sm text-fg hover:text-accent"
              >
                {profile.phone}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setPhoneShown(true)}
                className="min-h-[44px] font-mono text-sm text-muted underline decoration-hairline-strong underline-offset-4 transition-colors hover:text-accent"
              >
                Reveal phone number
              </button>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
