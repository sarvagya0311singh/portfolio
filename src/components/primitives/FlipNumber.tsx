/**
 * A scoreboard number: when the value changes, each character that changed
 * flips down into place like a split-flap board (unchanged ones stay still).
 * Pure CSS on keyed spans; screen readers get the plain value once.
 */
export function FlipNumber({ value, className }: { value: number | string; className?: string }) {
  const text = String(value);
  return (
    <span className={`flip-num ${className ?? ''}`} aria-label={text}>
      {text.split('').map((ch, i) => (
        // Key on position + character: a changed character remounts and flips.
        <span key={`${text.length - i}-${ch}`} className="flip-num__ch" aria-hidden="true">
          {ch}
        </span>
      ))}
    </span>
  );
}
