import type { Transition, Variants } from 'motion/react';

/** Motion tokens. Nothing over 600ms; most UI motion 200–350ms. */
export const duration = {
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  page: 0.5,
} as const;

export const ease = {
  standard: [0.2, 0, 0, 1],
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
} as const;

/**
 * Section reveal. Additive — the element is fully visible in CSS by default, so a
 * misfired observer or disabled JS never leaves content stuck invisible. Framer
 * only animates from the hidden state when it actually mounts and observes.
 */
export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: ease.enter },
  },
};

export const staggerParent: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05, delayChildren: 0.02 },
  },
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.base, ease: ease.enter },
  },
};

export const pageTransition: {
  initial: Record<string, number>;
  animate: Record<string, number>;
  exit: Record<string, number>;
  transition: Transition;
} = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: duration.page, ease: ease.standard },
};

/** Reduced-motion variants: opacity only, under 150ms, no transforms. */
export const reducedReveal: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.12 } },
};

export const reducedPage = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.12 },
};
