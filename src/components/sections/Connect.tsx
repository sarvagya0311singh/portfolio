import { useState } from 'react';
import { profile } from '@/content/profile';
import { Section } from './Section';
import { Copy, Check, ArrowUpRight, Download } from '@/components/icons';
import { useClipboard } from '@/hooks/useClipboard';
import { cn } from '@/lib/cn';

export function Connect() {
  const { state, copy } = useClipboard();
  const [phoneShown, setPhoneShown] = useState(false);

  return (
    <Section
      id="connect"
      index="05"
      label="Let's Connect"
      title={<span className="font-serif text-[1.15em] italic tracking-normal">The inbox is open.</span>}
      intro={profile.connectLine}
    >
      {/* Primary action: the email, big, with copy. */}
      <div className="flex flex-wrap items-center gap-3">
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

      {/* Elsewhere: socials + résumé. */}
      <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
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
    </Section>
  );
}
