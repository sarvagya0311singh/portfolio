import { useRef, type ReactNode } from 'react';
import { m, useSpring } from 'motion/react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/cn';

/**
 * Pulls its child a little toward the pointer while the pointer is near, and
 * springs back when it leaves, like a ball leaning toward the cue. Decorative,
 * so: mouse/trackpad only, never under reduced motion, and the pull is capped
 * (`strength` × distance, max ~12px) so the target never runs from the click.
 */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const spring = { stiffness: 220, damping: 18, mass: 0.6 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const active = fine && !reduced;

  const onMove = (e: React.PointerEvent) => {
    if (!active || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    x.set(Math.max(-12, Math.min(12, dx * strength)));
    y.set(Math.max(-10, Math.min(10, dy * strength)));
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <m.div
      ref={ref}
      className={cn('inline-block', className)}
      style={active ? { x, y } : undefined}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </m.div>
  );
}
