import type { ReactNode } from 'react';
import { m } from 'motion/react';
import { useEntrance } from '@/hooks/useEntrance';
import type { Variants } from 'motion/react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { reducedReveal, revealVariants, staggerChild, staggerParent } from '@/lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger direct children (each wrapped in RevealItem). */
  stagger?: boolean;
  as?: 'div' | 'section' | 'ul' | 'li' | 'header';
}

export function Reveal({ children, className, stagger = false, as = 'div' }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, controls } = useEntrance<HTMLElement>();
  const variants: Variants = reduced ? reducedReveal : stagger ? staggerParent : revealVariants;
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
  as?: 'div' | 'li' | 'span';
}

/** Child of a staggered Reveal. */
export function RevealItem({ children, className, as = 'div' }: RevealItemProps) {
  const reduced = usePrefersReducedMotion();
  const MotionTag = m[as];
  return (
    <MotionTag className={className} variants={reduced ? reducedReveal : staggerChild}>
      {children}
    </MotionTag>
  );
}
