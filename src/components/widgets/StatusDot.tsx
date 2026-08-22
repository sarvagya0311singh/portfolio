import type { ProjectStatus } from '@/types/content';
import { cn } from '@/lib/cn';

const STATUS: Record<ProjectStatus, { label: string; dot: string }> = {
  live: { label: 'Live', dot: 'bg-success' },
  wip: { label: 'In progress', dot: 'bg-warn' },
  archived: { label: 'Archived', dot: 'bg-muted' },
  private: { label: 'Private / internal', dot: 'bg-info' },
};

/** Status shown as a dot AND a text label, so colour is never the sole signal. */
export function StatusDot({ status, className }: { status: ProjectStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className={cn('h-2 w-2 rounded-full', s.dot)} aria-hidden="true" />
      <span className="font-mono text-[0.6875rem] uppercase tracking-wide text-muted">
        {s.label}
      </span>
    </span>
  );
}
