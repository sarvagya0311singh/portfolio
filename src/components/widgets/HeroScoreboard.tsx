import { useEffect, useState, type CSSProperties } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { PotEvent } from './HeroCanvas';

const NAME: Record<string, string> = {
  '#c8323b': 'red',
  '#f3c13a': 'yellow',
  '#2f9e5f': 'green',
  '#8a5432': 'brown',
  '#2f68cf': 'blue',
  '#ec8db0': 'pink',
  '#1b1b1b': 'black',
};

/**
 * The hero table's scoreboard. Before the first pot it's a one-line hint that
 * the cursor is the cue; after, it keeps the current break in snooker points.
 * Potting the cue ball is a foul and ends the break; clearing the table re-racks.
 * Only for mouse/trackpad (touch can't push balls) and never under reduced motion.
 */
export function HeroScoreboard() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reduced = usePrefersReducedMotion();
  const [breakPts, setBreakPts] = useState(0);
  const [best, setBest] = useState(0);
  const [note, setNote] = useState<{ text: string; tone: 'pot' | 'foul' | 'clear' } | null>(null);
  const [started, setStarted] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const onPot = (e: Event) => {
      const d = (e as CustomEvent<PotEvent>).detail;
      if (d.kind === 'reset') {
        setBreakPts(0);
        setNote(null);
        return;
      }
      setStarted(true);
      setTick((t) => t + 1);
      if (d.kind === 'pot') {
        setBreakPts((b) => b + d.points);
        setNote({ text: `+${d.points} ${NAME[d.color] ?? ''}`.trim(), tone: 'pot' });
      } else if (d.kind === 'foul') {
        setBreakPts(0);
        setNote({ text: 'Foul · in-off', tone: 'foul' });
      } else {
        setNote({ text: 'Clearance! Re-racking…', tone: 'clear' });
      }
    };
    window.addEventListener('hall:pot', onPot);
    return () => window.removeEventListener('hall:pot', onPot);
  }, []);

  useEffect(() => {
    setBest((x) => Math.max(x, breakPts));
  }, [breakPts]);

  if (!fine || reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-10 right-[var(--spacing-gutter)] z-[1] hidden md:block"
    >
      {!started ? (
        <p
          className="hero-item flex items-center gap-2.5 rounded-full bg-[rgb(6_10_8_/_0.55)] px-4 py-2 text-sm font-semibold text-ivory ring-1 ring-[rgb(244_237_218_/_0.14)]"
          style={{ '--i': 4 } as CSSProperties}
        >
          <span className="cue-dot-hint" />
          Your cursor is the cue. Pot a ball.
        </p>
      ) : (
        <div className="flex items-stretch overflow-hidden rounded-xl bg-[rgb(6_10_8_/_0.72)] text-ivory ring-1 ring-[rgb(244_237_218_/_0.14)]">
          <div className="px-4 py-2.5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[#c3cbbb]">
              Break
            </p>
            <p
              key={`b-${tick}`}
              className="score-pop display text-[2.25rem] leading-none text-[var(--ball-yellow)] tnum"
            >
              {breakPts}
            </p>
          </div>
          <div className="border-l border-[rgb(244_237_218_/_0.12)] px-4 py-2.5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[#c3cbbb]">
              Best
            </p>
            <p className="display text-[2.25rem] leading-none tnum">{best}</p>
          </div>
          {note && (
            <p
              key={`n-${tick}`}
              className={`note-in flex items-center border-l border-[rgb(244_237_218_/_0.12)] px-4 text-sm font-bold uppercase tracking-[0.06em] ${
                note.tone === 'foul'
                  ? 'text-[#ff9b9b]'
                  : note.tone === 'clear'
                    ? 'text-[var(--ball-yellow)]'
                    : 'text-ivory'
              }`}
            >
              {note.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
