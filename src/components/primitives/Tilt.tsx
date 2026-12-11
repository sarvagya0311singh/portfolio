import { useRef, type CSSProperties, type ReactNode } from 'react';
import { m, useMotionTemplate, useSpring } from 'motion/react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/cn';

/**
 * Tilts its child toward the pointer in 3D (max ±`max` degrees) on a spring,
 * with a soft light glare that follows the cursor. Mouse/trackpad only, and
 * off under reduced motion (it renders a plain wrapper then).
 */
export function Tilt({
  children,
  max = 7,
  className,
  style,
}: {
  children: ReactNode;
  max?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const spring = { stiffness: 180, damping: 18, mass: 0.6 };
  const rx = useSpring(0, spring);
  const ry = useSpring(0, spring);
  const gx = useSpring(50, spring);
  const gy = useSpring(50, spring);
  const glare = useSpring(0, { stiffness: 200, damping: 30 });
  const background = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgb(255 255 255 / ${glare}), transparent 55%)`;
  const active = fine && !reduced;

  const onMove = (e: React.PointerEvent) => {
    if (!active || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * max);
    rx.set(-(py - 0.5) * 2 * max);
    gx.set(px * 100);
    gy.set(py * 100);
    glare.set(0.16);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    glare.set(0);
  };

  return (
    <m.div
      ref={ref}
      className={cn('relative', className)}
      style={
        active
          ? { ...style, rotateX: rx, rotateY: ry, transformPerspective: 1000 }
          : style
      }
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
      {active && (
        <m.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ background }}
        />
      )}
    </m.div>
  );
}
