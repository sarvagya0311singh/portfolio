import type { ReactNode } from 'react';
import { m } from 'motion/react';
import { useEntrance } from '@/hooks/useEntrance';
import type { Variants } from 'motion/react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import {
  reducedReveal,
  revealSet,
  staggerChild,
  staggerParent,
  type RevealVariant,
} from '@/lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger direct children (each wrapped in RevealItem). */
  stagger?: boolean;
  as?: 'div' | 'section' | 'ul' | 'li' | 'header' | 'figure';
  /** How it enters (ignored when `stagger`, where children choose). */
  variant?: RevealVariant;
}

export function Reveal({
  children,
  className,
  stagger = false,
  as = 'div',
  variant = 'up',
}: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, controls } = useEntrance<HTMLElement>();
  const variants: Variants = reduced ? reducedReveal : stagger ? staggerParent : revealSet[variant];
  const MotionTag = m[as];

  return (
    <MotionTag
      ref={ref as never}
      className={className}
      variants={variants}
      initial={false}
      animate={controls}
    >
      {children}
    </MotionTag>
  );
}

interface RevealItemProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'span' | 'p';
  variant?: RevealVariant;
}

/** Child of a staggered Reveal. */
export function RevealItem({ children, className, as = 'div', variant }: RevealItemProps) {
  const reduced = usePrefersReducedMotion();
  const MotionTag = m[as];
  const v = reduced ? reducedReveal : variant ? revealSet[variant] : staggerChild;
  return (
    <MotionTag className={className} variants={v}>
      {children}
    </MotionTag>
  );
}
