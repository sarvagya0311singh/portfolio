import { profile } from '@/content/profile';
import { useLocalTime } from '@/hooks/useLocalTime';
import { cn } from '@/lib/cn';
import type { Availability } from '@/types/content';

const AVAILABILITY: Record<Availability, { text: string; dot: string }> = {
  open: { text: 'Open to work', dot: 'bg-success' },
  selective: { text: 'Open to select roles', dot: 'bg-success' },
  closed: { text: 'Not looking right now', dot: 'bg-warn' },
};

/**
 * Availability + live local time with an asleep/working hint, derived from a real
 * IANA timezone so it stays correct across DST for any viewer. The status is
 * carried by text, not by the dot colour alone.
 */
export function StatusPill({
  className,
  showTime = true,
}: {
  className?: string;
  showTime?: boolean;
}) {
  const status = AVAILABILITY[profile.availability];
  const { time, hint } = useLocalTime(profile.timezone);
  const city = profile.location.split(',')[0] ?? profile.location;

  return (
    <span
      className={cn(
        'inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-hairline bg-surface/60 px-3 py-1.5 font-mono text-xs text-secondary',
        className
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        <span className={cn('h-2 w-2 rounded-full', status.dot)} aria-hidden="true" />
        <span className="text-fg">{status.text}</span>
      </span>
      {showTime && time && (
        <>
          <span aria-hidden="true" className="text-muted">
            ·
          </span>
          <span className="tnum">
            {time} in {city}
            {hint === 'probably asleep' && <span className="text-muted"> · probably asleep</span>}
          </span>
        </>
      )}
    </span>
  );
}
