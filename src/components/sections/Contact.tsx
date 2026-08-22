import { useState } from 'react';
import { profile } from '@/content/profile';
import { Section } from './Section';
import { Copy, Check, Mail } from '@/components/icons';
import { useClipboard } from '@/hooks/useClipboard';
import { cn } from '@/lib/cn';

export function Contact() {
  const { state, copy } = useClipboard();
  const [phoneShown, setPhoneShown] = useState(false);

  return (
    <Section
      id="contact"
      index="08"
      label="Contact"
      title="Building something where taste and range matter? Let's talk."
    >
      <div className="space-y-10">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-muted">Email</p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-3 font-mono text-[clamp(1.25rem,1rem+2vw,2.25rem)] font-medium text-fg transition-colors hover:text-accent"
            >
              <Mail className="text-[0.8em] text-muted" />
              {profile.email}
            </a>
            <button
              type="button"
              onClick={() => void copy(profile.email)}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 font-mono text-xs transition-colors hover:border-accent hover:text-accent',
                state === 'copied' && 'border-accent text-accent'
              )}
              aria-label="Copy email address"
            >
              {state === 'copied' ? <Check /> : <Copy />}
              {state === 'copied' ? 'Copied' : state === 'error' ? 'Press ⌘C' : 'Copy'}
            </button>
            <span aria-live="polite" className="sr-only">
              {state === 'copied' ? 'Email address copied to clipboard' : ''}
            </span>
          </div>
        </div>

        {profile.phone && (
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-muted">Phone</p>
            {phoneShown ? (
              <a
                href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}
                className="font-mono text-lg text-fg hover:text-accent"
              >
                {profile.phone}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setPhoneShown(true)}
                className="min-h-[44px] rounded-full border border-hairline px-4 py-2 font-mono text-sm text-secondary transition-colors hover:border-accent hover:text-accent"
              >
                Reveal phone number
              </button>
            )}
          </div>
        )}

        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-muted">Elsewhere</p>
          <ul className="flex flex-wrap gap-3">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline px-4 py-2 text-sm text-secondary transition-colors hover:border-accent hover:text-accent"
                >
                  {s.label}
                  <span className="font-mono text-xs text-muted">@{s.handle} ↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
