import type { ReactNode } from 'react';
import { Container } from '@/components/primitives/Container';
import { Reveal } from '@/components/primitives/Reveal';
import { cn } from '@/lib/cn';

interface SectionProps {
  id: string;
  index: string;
  label: string;
  title?: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  className?: string;
  as?: 'section';
}

/**
 * The site's rhythmic unit: a mono index label ("01 — WORK") over a hairline rule,
 * an optional heading and intro, then content. Every section has a stable id for
 * deep links, and scroll-margin (set globally) keeps the header off the anchor.
 */
export function Section({
  id,
  index,
  label,
  title,
  intro,
  children,
  wide = false,
  className,
}: SectionProps) {
  return (
    <section id={id} className={cn('py-24 md:py-40 scroll-mt-24', className)}>
      <Container wide={wide}>
        <Reveal>
          <div className="relative mb-10 border-t border-hairline pt-5 md:mb-16">
            {/* Big translucent section numeral, a designed heading flourish. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-4 select-none font-mono text-[clamp(3.5rem,8vw,7rem)] font-bold leading-none tracking-tighter tnum"
              style={{ color: 'color-mix(in srgb, var(--color-fg) 6%, transparent)' }}
            >
              {index}
            </span>

            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-accent tnum">
                {index}
              </span>
            </div>

            {/* Section name = the big, glittery heading. */}
            <h2 className="shimmer-text relative mt-4 text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[1.0] tracking-[-0.03em]">
              {label}
            </h2>

            {title && (
              <p className="relative mt-4 max-w-[62ch] text-lead text-secondary text-pretty">
                {title}
              </p>
            )}
            {intro && (
              <div className="relative mt-3 max-w-[62ch] text-secondary text-pretty">{intro}</div>
            )}
          </div>
        </Reveal>
        {children}
      </Container>
    </section>
  );
}

/** The "01 — WORK" micro-label on its own, for case-study sub-headings. */
export function MonoIndex({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted tnum">{index}</span>
      <span className="font-mono text-xs uppercase tracking-[0.14em] text-secondary">{label}</span>
    </div>
  );
}
