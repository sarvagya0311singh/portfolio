import type { Transition, Variants } from 'motion/react';

/**
 * Motion tokens, mirrored from globals.css (--ease-out-expo, --ease-out-quart,
 * --ease-in-out). UI feedback stays under 300ms; one-time scroll entrances may
 * run to 700ms because they happen once per visit and never block input.
 */
export const duration = {
  fast: 0.16,
  base: 0.25,
  slow: 0.6,
  page: 0.32,
} as const;

export const ease = {
  /** --ease-out-quart: UI feedback, small entrances. */
  standard: [0.25, 1, 0.5, 1],
  /** --ease-out-expo: one-time entrances; fast start, long settle. */
  enter: [0.16, 1, 0.3, 1],
  /** --ease-in-out: on-screen movement. */
  exit: [0.65, 0, 0.35, 1],
} as const;

/**
 * Section reveal. Additive — the element is fully visible in CSS by default, so a
 * misfired observer or disabled JS never leaves content stuck invisible. Framer
 * only animates from the hidden state when it actually mounts and observes.
 */
export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: ease.enter },
  },
};

export const staggerParent: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: ease.enter },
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

/**
 * Section heading entrance: the section's colour ball rolls in from the left
 * and comes to rest as the heading wipes on beside it (clip-path, compositor-
 * friendly), then the subtitle settles. Plays once per section per visit.
 */
export const headingParent: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
export const headingBall: Variants = {
  hidden: { opacity: 0, x: '-1.4em', rotate: -240 },
  visible: {
    opacity: 1,
    x: 0,
    rotate: 0,
    transition: { duration: 0.7, ease: ease.enter },
  },
};
export const headingText: Variants = {
  hidden: { clipPath: 'inset(-0.1em 100% -0.2em 0)' },
  visible: {
    clipPath: 'inset(-0.1em 0% -0.2em 0)',
    transition: { duration: 0.6, ease: ease.enter },
  },
};
export const headingSub: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: ease.enter, delay: 0.1 } },
};

/**
 * Entrance variants, so each section arrives in its own way instead of every
 * block fading up identically. All are one-time, ease-out-expo, ≤ 0.8s.
 */
export type RevealVariant =
  | 'up'
  | 'left'
  | 'right'
  | 'blur'
  | 'clip'
  | 'deal'
  | 'dealRight'
  | 'scale';
const enter = (extra: object = {}) => ({
  transition: { duration: 0.75, ease: ease.enter, ...extra },
});
export const revealSet: Record<RevealVariant, Variants> = {
  up: revealVariants,
  left: {
    hidden: { opacity: 0, x: -56 },
    visible: { opacity: 1, x: 0, ...enter() },
  },
  right: {
    hidden: { opacity: 0, x: 56 },
    visible: { opacity: 1, x: 0, ...enter() },
  },
  /** Text sharpening out of a soft blur. */
  blur: {
    hidden: { opacity: 0, y: 18, filter: 'blur(10px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)', ...enter({ duration: 0.8 }) },
  },
  /** Images wiping open from the top, settling from a slight zoom. */
  clip: {
    hidden: { clipPath: 'inset(0% 0% 100% 0%)', scale: 1.04 },
    visible: { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ...enter({ duration: 0.9 }) },
  },
  /** A card dealt onto the table from the left. */
  deal: {
    hidden: { opacity: 0, x: -90, y: 30, rotate: -10 },
    visible: { opacity: 1, x: 0, y: 0, rotate: 0, ...enter({ duration: 0.85 }) },
  },
  /** The same card, dealt in from the right. */
  dealRight: {
    hidden: { opacity: 0, x: 90, y: 30, rotate: 10 },
    visible: { opacity: 1, x: 0, y: 0, rotate: 0, ...enter({ duration: 0.85 }) },
  },
  /** Swings up into place from a slight tilt. */
  scale: {
    hidden: { opacity: 0, y: 40, scale: 0.94, rotateX: 12, transformPerspective: 1200 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      rotateX: 0,
      transformPerspective: 1200,
      ...enter({ duration: 0.85 }),
    },
  },
};
