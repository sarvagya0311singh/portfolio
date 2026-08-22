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
          <div className="mb-8 md:mb-12">
            <div className="flex items-center gap-4 border-t border-hairline pt-4">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted tnum">
                {index}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-secondary">
                {label}
              </span>
            </div>
            {title && (
              <h2 className="mt-6 max-w-[20ch] text-h2 font-semibold leading-[1.1] tracking-[-0.02em]">
                {title}
              </h2>
            )}
            {intro && <div className="mt-5 max-w-[60ch] text-lead text-secondary">{intro}</div>}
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
