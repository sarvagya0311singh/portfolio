import { useEffect, useState } from 'react';
import { profile } from '@/content/profile';
import { Section } from './Section';
import { Copy, Check, ArrowUpRight, Download } from '@/components/icons';
import { useClipboard } from '@/hooks/useClipboard';
import { cn } from '@/lib/cn';
import { Reveal, RevealItem } from '@/components/primitives/Reveal';

/**
 * The close: back on a lit table. The email is set as large as the name in the
 * hero, so the page ends on its one real action. Other routes are plain rows.
 */
export function Connect() {
  const { state, copy } = useClipboard();
  const [phoneShown, setPhoneShown] = useState(false);
  const [copyKey, setCopyKey] = useState('⌘C');
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setCopyKey('Ctrl+C');
  }, []);

  const rows = [
    ...profile.socials.map((s) => ({
      key: s.label,
      label: s.label,
      detail: `@${s.handle}`,
      href: s.href,
      icon: <ArrowUpRight />,
      external: true,
    })),
    {
      key: 'resume',
      label: 'Résumé',
      detail: 'Download CV',
      href: profile.resumePdf,
      icon: <Download />,
      external: false,
    },
  ];

  return (
    <Section
      id="connect"
      index="05"
      label="Let's Connect"
      ball="pink"
      ground="baize"
      title="The inbox is open."
      intro={profile.connectLine}
      className="md:pb-40"
    >
      {/* Primary action: the email, at display size, with copy. */}
      <Reveal variant="blur" className="flex flex-col items-start gap-5">
        <a
          href={`mailto:${profile.email}`}
          className="group relative max-w-full pb-2 font-display text-[clamp(1.75rem,0.3rem+6.2vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.005em] text-fg"
        >
          {/* Break after the @ only if it truly can't fit, never mid-word. */}
          {profile.email.split('@')[0]}@<wbr />
          {profile.email.split('@')[1]}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[0.06em] w-full rounded-full bg-hairline-strong"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[0.06em] w-full origin-left scale-x-0 rounded-full bg-accent transition-transform duration-400 ease-[var(--ease-out-expo)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
          />
        </a>
        <button
          type="button"
          onClick={() => void copy(profile.email)}
          aria-label="Copy email address"
          className={cn(
            'inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold [transition:background-color_200ms_ease,border-color_200ms_ease,color_200ms_ease,transform_160ms_var(--ease-out-quart)] active:scale-[0.97]',
            state === 'copied'
              ? 'border-accent bg-accent text-accent-fg'
              : 'border-hairline-strong text-fg hover:border-fg'
          )}
        >
          <span className="relative grid h-4 w-4 place-items-center">
            <Copy
              className={cn(
                'absolute transition-[opacity,transform,filter] duration-200 ease-[var(--ease-out-quart)]',
                state === 'copied'
                  ? 'scale-50 opacity-0 blur-[2px]'
                  : 'scale-100 opacity-100 blur-0'
              )}
            />
            <Check
              className={cn(
                'absolute transition-[opacity,transform,filter] duration-200 ease-[var(--ease-out-quart)]',
                state === 'copied'
                  ? 'scale-100 opacity-100 blur-0'
                  : 'scale-50 opacity-0 blur-[2px]'
              )}
            />
          </span>
          {state === 'copied' ? 'Copied' : state === 'error' ? `Press ${copyKey}` : 'Copy'}
        </button>
        <span aria-live="polite" className="sr-only">
          {state === 'copied' ? 'Email address copied to clipboard' : ''}
        </span>
      </Reveal>

      {/* Elsewhere: socials + résumé, as rows. */}
      <Reveal
        stagger
        as="ul"
        className="mt-16 max-w-4xl border-t-2 border-hairline-strong md:mt-20"
      >
        {rows.map((r) => (
          <RevealItem
            as="li"
            variant="right"
            key={r.key}
            className="border-b-2 border-hairline-strong"
          >
            <a
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[76px] items-center justify-between gap-4 py-4"
            >
              <span className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span className="display text-[clamp(1.75rem,1.3rem+1.6vw,2.75rem)] leading-none text-fg transition-colors duration-200 group-hover:text-accent">
                  {r.label}
                </span>
                <span className="text-base text-secondary">{r.detail}</span>
              </span>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-hairline-strong text-lg text-fg transition-[background-color,border-color,color,transform] duration-300 ease-[var(--ease-out-expo)] motion-safe:group-hover:-rotate-12 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg group-active:scale-90">
                {r.icon}
              </span>
              {r.external && <span className="sr-only">(opens in a new tab)</span>}
            </a>
          </RevealItem>
        ))}
      </Reveal>

      {profile.phone && (
        <div className="mt-8">
          {phoneShown ? (
            <a
              href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}
              className="inline-flex min-h-11 items-center font-mono text-base text-fg underline decoration-hairline-strong underline-offset-4 hover:decoration-accent"
            >
              {profile.phone}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setPhoneShown(true)}
              className="inline-flex min-h-11 items-center text-base font-medium text-secondary underline decoration-hairline-strong decoration-2 underline-offset-[6px] transition-[color,text-decoration-color] duration-200 hover:text-fg hover:decoration-accent"
            >
              Reveal phone number
            </button>
          )}
        </div>
      )}
    </Section>
  );
}
