import { useEffect, useState } from 'react';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface CountUpProps {
  /** e.g. "+11%", "50%", "6". Non-numeric values render verbatim. */
  value: string;
  durationMs?: number;
  className?: string;
}

const NUMERIC = /^([+~]?)(\d+(?:\.\d+)?)(.*)$/;

/**
 * Counts a numeric metric up on first scroll into view, once. Reduced-motion and
 * non-numeric values render the final string immediately.
 */
export function CountUp({ value, durationMs = 1100, className }: CountUpProps) {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLSpanElement>({ rootMargin: '-15% 0px' });
  const match = value.match(NUMERIC);
  const target = match ? Number(match[2]) : NaN;
  const decimals = match && match[2]?.includes('.') ? (match[2].split('.')[1]?.length ?? 0) : 0;
  const [display, setDisplay] = useState<number>(reduced || !match ? target : 0);

  useEffect(() => {
    if (!match || reduced) return;
    if (!inView) return;
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const progress = Math.min(1, (t - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
      else setDisplay(target);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, match, reduced, target, durationMs]);

  if (!match) return <span className={className}>{value}</span>;

  return (
    <span ref={ref} className={className}>
      {match[1]}
      {display.toFixed(decimals)}
      {match[3]}
    </span>
  );
}
