import type { CSSProperties, ReactNode } from 'react';

import { Container } from '@/components/primitives/Container';
import { m } from 'motion/react';
import { useEntrance } from '@/hooks/useEntrance';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import {
  headingBall,
  headingParent,
  headingSub,
  headingText,
  reducedReveal,
} from '@/lib/motion';
import { cn } from '@/lib/cn';

export type Ground = 'hall' | 'baize' | 'ivory';

/**
 * Colour balls in potting order. Sections take them in sequence, so the order
 * of the page reads like clearing the colours: yellow, green, brown, blue, pink.
 */
export const BALL = {
  yellow: 'var(--ball-yellow)',
  green: 'var(--ball-green)',
  brown: 'var(--ball-brown)',
  blue: 'var(--ball-blue)',
  pink: 'var(--ball-pink)',
  black: 'var(--ball-black)',
  red: 'var(--ball-red)',
} as const;
export type BallName = keyof typeof BALL;

interface SectionProps {
  id: string;
  /** Kept for API compatibility; the potting order now carries the sequence. */
  index?: string;
  label: string;
  ball?: BallName;
  ground?: Ground;
  title?: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  /** Extra classes for the content column (e.g. a responsive max-width), overriding `wide`. */
  contentClassName?: string;
  className?: string;
}

/**
 * The page's rhythmic unit. A section is painted in one ground (hall, baize or
 * ivory) and opens with its colour ball beside a condensed display heading.
 */
export function Section({
  id,
  label,
  ball = 'yellow',
  ground = 'hall',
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
      aria-labelledby={`${id}-heading`}
      className={cn(
        `ground-${ground} relative isolate py-24 md:py-36`,
        ground === 'baize' && 'felt rail-top rail-bottom',
        className
      )}
      style={{ '--section-ball': BALL[ball] } as CSSProperties}
    >
      {ground === 'baize' && <span aria-hidden="true" className="lamp" />}
      <Container>
        <SectionHeading
          id={id}
          label={label}
          ball={BALL[ball]}
          title={title}
          intro={intro}
        />
      </Container>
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

/**
 * The section's opening: colour ball + display heading (+ subtitle/intro).
 * Additive (see useEntrance): prerendered HTML is always visible, and only
 * headings still below the fold are armed for the entrance. Reduced motion gets a short opacity fade, no travel or wipe.
 */
function SectionHeading({
  id,
  label,
  ball,
  title,
  intro,
}: {
  id: string;
  label: string;
  ball: string;
  title?: ReactNode;
  intro?: ReactNode;
}) {
  const reduced = usePrefersReducedMotion();
  const { ref, controls } = useEntrance<HTMLElement>('0px 0px -15% 0px');
  const v = (variants: typeof headingBall) => (reduced ? reducedReveal : variants);

  return (
    <m.header
      ref={ref}
      className="mb-12 md:mb-20"
      variants={headingParent}
      initial={false}
      animate={controls}
    >
      <div className="flex items-center gap-[0.28em] text-section">
        <m.span
          aria-hidden="true"
          variants={v(headingBall)}
          className="ball relative -top-[0.04em] h-[0.5em] w-[0.5em]"
          style={{ '--ball': ball } as CSSProperties}
        />
        <m.h2
          id={`${id}-heading`}
          variants={v(headingText)}
          className="display text-section leading-[0.86] text-fg"
        >
          {label}
        </m.h2>
      </div>

      {title && (
        <m.p
          variants={v(headingSub)}
          className="mt-5 max-w-[34ch] text-lead font-medium italic text-secondary md:mt-7"
        >
          {title}
        </m.p>
      )}
      {intro && (
        <m.div variants={v(headingSub)} className="mt-4 max-w-[62ch] text-secondary text-pretty">
          {intro}
        </m.div>
      )}
    </m.header>
  );
}

/** A small label for case-study sub-headings: index in mono, label in text face. */
export function MonoIndex({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-mono text-xs text-muted tnum">{index}</span>
      <span className="text-sm font-semibold uppercase tracking-[0.12em] text-secondary">
        {label}
      </span>
    </div>
  );
}
