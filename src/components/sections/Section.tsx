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
  /** Extra classes for the content column (e.g. a responsive max-width), overriding `wide`. */
  contentClassName?: string;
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
  contentClassName,
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn('mt-8 flex min-h-[100svh] flex-col justify-start pb-8 pt-0', className)}
    >
      {/* The heading always sits in the standard column so every section's title
          starts on the same left edge — even when the content below runs `wide`. */}
      <Container>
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

            {/* Section name = the big, glittery heading. The section number shows only
                once, as the large ghost numeral above-right. */}
            {/* pb + looser line-height so descenders (j, y, g) aren't clipped by
                the background-clip:text box. */}
            <h2 className="shimmer-text relative pb-[0.18em] text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[1.08] tracking-[-0.03em]">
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
      </Container>
      {/* Content column: `wide` widens only the body, not the heading above.
          `contentMaxWidth` overrides it for sections that need extra room (e.g.
          Projects, so the image/text keep their size while sitting farther apart). */}
      {contentClassName ? (
        <div className={cn('mx-auto w-full px-[var(--spacing-gutter)]', contentClassName)}>
          {children}
        </div>
      ) : (
        <Container wide={wide}>{children}</Container>
      )}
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
