import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ContainerProps {
  children: ReactNode;
  wide?: boolean;
  className?: string;
  as?: 'div' | 'section' | 'header' | 'footer' | 'main' | 'nav';
}

/** Centered content column with responsive gutters. `wide` widens for the hero. */
export function Container({ children, wide = false, className, as = 'div' }: ContainerProps) {
  const Tag = as;
  return (
    <Tag
      className={cn(
        'mx-auto w-full px-[var(--spacing-gutter)]',
        wide ? 'max-w-[87.5rem]' : 'max-w-[75rem]',
        className
      )}
    >
      {children}
    </Tag>
  );
}
