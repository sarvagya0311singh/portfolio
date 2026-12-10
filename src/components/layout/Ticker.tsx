import type { CSSProperties } from 'react';
import { profile } from '@/content/profile';

const AVAILABILITY: Record<typeof profile.availability, string> = {
  open: 'Open to work',
  selective: 'Open to select roles',
  closed: 'Not looking right now',
};

const BALLS = ['--ball-red', '--ball-yellow', '--ball-green', '--ball-brown', '--ball-blue', '--ball-pink'];

/**
 * A scoreboard ticker, like the strap across the bottom of a snooker broadcast.
 * Every item is an existing fact (availability, role, location, email), separated
 * by colour balls. A pure CSS loop (two copies, translateX −50%) that pauses on
 * hover. Under reduced motion it stops and shows one static line. Screen readers
 * get the facts once, as plain text.
 */
export function Ticker() {
  const items = [AVAILABILITY[profile.availability], profile.role, profile.location, profile.email];
  const run = (copy: number) => (
    <div className="ticker__run" aria-hidden={copy > 0 || undefined}>
      {items.map((t, i) => (
        <span key={`${copy}-${t}`} className="ticker__item">
          <span
            className="ball h-3 w-3"
            style={{ '--ball': `var(${BALLS[(i + copy * items.length) % BALLS.length]})` } as CSSProperties}
          />
          {t}
        </span>
      ))}
    </div>
  );

  return (
    <div className="ticker" role="marquee" aria-label="Status">
      <div className="ticker__track">
        {run(0)}
        {run(1)}
      </div>
    </div>
  );
}
