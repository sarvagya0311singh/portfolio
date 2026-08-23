import { cn } from '@/lib/cn';

interface ImagePlaceholderProps {
  /** Mono label shown in the slot, e.g. "IMG://PROFILE" or "IMG://01". */
  label?: string;
  aspect?: string;
  className?: string;
  rounded?: boolean;
}

/**
 * A framed blank image slot for content that isn't in yet. Swap it for a real
 * `<Media>` once you have the asset — the surrounding layout won't move. Purely
 * decorative, hidden from assistive tech.
 */
export function ImagePlaceholder({
  label = 'IMG://',
  aspect = '4 / 3',
  className,
  rounded = true,
}: ImagePlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      style={{ aspectRatio: aspect }}
      className={cn(
        'relative grid w-full place-items-center overflow-hidden border border-hairline bg-elevated/40',
        rounded && 'rounded-xl',
        className
      )}
    >
      {/* subtle diagonal hatch so an empty slot reads as intentional, not broken */}
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, var(--color-hairline-strong) 0 1px, transparent 1px 12px)',
        }}
      />
      <span className="relative font-mono text-xs uppercase tracking-[0.18em] text-muted">
        {label}
      </span>
    </div>
  );
}
