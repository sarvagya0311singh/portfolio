import { cn } from '@/lib/cn';

/** Hairline rule. Decorative, hidden from assistive tech. */
export function Divider({ className }: { className?: string }) {
  return <hr className={cn('h-px w-full border-0 bg-hairline', className)} aria-hidden="true" />;
}
