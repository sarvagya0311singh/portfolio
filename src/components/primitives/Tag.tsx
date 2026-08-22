import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface TagProps {
  children: ReactNode;
  className?: string;
  tone?: 'default' | 'accent' | 'muted';
  size?: 'sm' | 'md';
}

/** Mono metadata chip — years, stack, section counts. */
export function Tag({ children, className, tone = 'default', size = 'sm' }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border font-mono uppercase tracking-wide',
        size === 'sm' ? 'px-2 py-0.5 text-[0.6875rem]' : 'px-2.5 py-1 text-xs',
        tone === 'default' && 'border-hairline text-secondary',
        tone === 'muted' && 'border-transparent bg-elevated text-muted',
        tone === 'accent' && 'border-transparent text-accent',
        tone === 'accent' && 'bg-[color-mix(in_srgb,var(--color-accent)_14%,transparent)]',
        className
      )}
    >
      {children}
    </span>
  );
}
