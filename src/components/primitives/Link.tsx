import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { ArrowUpRight } from '@/components/icons';

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  external?: boolean;
  showExternalIcon?: boolean;
  children: ReactNode;
  className?: string;
}

const linkStyle =
  'text-fg underline-offset-4 decoration-hairline-strong transition-colors duration-[150ms] hover:text-accent hover:decoration-accent focus-visible:text-accent';

/**
 * Text link. Internal paths use the router (no full reload); external links get
 * target/rel, an out-arrow, and a screen-reader "(opens in a new tab)" note.
 */
export function Link({
  href,
  external,
  showExternalIcon = true,
  children,
  className,
  ...rest
}: LinkProps) {
  const isExternal = external ?? /^https?:\/\//.test(href);

  if (!isExternal) {
    return (
      <RouterLink to={href} className={cn('underline', linkStyle, className)} {...rest}>
        {children}
      </RouterLink>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('underline', linkStyle, className)}
      {...rest}
    >
      {children}
      {showExternalIcon && <ArrowUpRight className="ml-0.5 inline-block align-[-0.1em] text-[0.8em]" />}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
