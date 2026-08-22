import { useState, type ReactNode } from 'react';
import { m } from 'motion/react';
import type { Variants } from 'motion/react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { reducedReveal, revealVariants, staggerChild, staggerParent } from '@/lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger direct children (each wrapped in RevealItem). */
  stagger?: boolean;
  as?: 'div' | 'section' | 'ul' | 'li' | 'header';
}

/**
 * Additive reveal. On the server and the first client render nothing is hidden,
 * so the prerendered HTML is fully visible and works with JS disabled or an
 * observer misfire. Only after hydration does the entrance animation attach.
 */
export function Reveal({ children, className, stagger = false, as = 'div' }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  useIsomorphicLayoutEffect(() => setHydrated(true), []);

  const variants: Variants = reduced ? reducedReveal : stagger ? staggerParent : revealVariants;
  const MotionTag = m[as];

  return (
    <MotionTag
      className={className}
      variants={variants}
      initial={hydrated ? 'hidden' : false}
      whileInView="visible"
      viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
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
