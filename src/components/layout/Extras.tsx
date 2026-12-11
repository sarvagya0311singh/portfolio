import { useEffect, useState, type CSSProperties } from 'react';
import { ACHIEVEMENT_EVENT, ACHIEVEMENTS, unlocked, type Achievement } from '@/lib/achievements';
import { isSoundOn, onSoundChange, setSound } from '@/lib/sound';
import { cn } from '@/lib/cn';

/**
 * Achievement toasts: slide in bottom-right (stacked), announce politely to
 * screen readers, and leave after a few seconds (or on click).
 */
export function AchievementToasts() {
  const [toasts, setToasts] = useState<(Achievement & { key: number })[]>([]);

  useEffect(() => {
    let n = 0;
    const onUnlock = (e: Event) => {
      const a = (e as CustomEvent<Achievement>).detail;
      const key = ++n;
      setToasts((t) => [...t.slice(-2), { ...a, key }]);
      window.setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 4800);
    };
    window.addEventListener(ACHIEVEMENT_EVENT, onUnlock);
    return () => window.removeEventListener(ACHIEVEMENT_EVENT, onUnlock);
  }, []);

  const total = ACHIEVEMENTS.length;
  return (
    <div className="toasts" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <button
          key={t.key}
          type="button"
          className="toast"
          onClick={() => setToasts((all) => all.filter((x) => x.key !== t.key))}
        >
          <span
            className="ball toast__ball"
            style={{ '--ball': t.ball } as CSSProperties}
            aria-hidden="true"
          />
          <span className="toast__text">
            <span className="toast__kicker">
              Achievement unlocked · {unlocked().size}/{total}
            </span>
            <strong>{t.title}</strong>
            <span className="toast__desc">{t.description}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** Speaker toggle: sound is off until the visitor turns it on. */
export function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(isSoundOn());
    return onSoundChange(setOn);
  }, []);

  return (
    <button
      type="button"
      onClick={() => setSound(!on)}
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      title={on ? 'Sound on' : 'Sound off'}
      className={cn('sound-toggle', on && 'is-on')}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H3v6h3l5 4V5z" />
        {on ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </>
        ) : (
          <>
            <path d="m17 9 5 6" />
            <path d="m22 9-5 6" />
          </>
        )}
      </svg>
    </button>
  );
}
