/**
 * Achievements: small badges for playing with the site. Each unlocks once,
 * is remembered per browser, and announces itself with a toast (and a chime
 * if sound is on). `unlock(id)` is safe to call any number of times.
 */
import { play } from './sound';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  /** Ball colour used for the badge. */
  ball: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-pot', title: 'First pot', description: 'Pot a ball on the hero table.', ball: 'var(--ball-red)' },
  { id: 'black', title: 'On the black', description: 'Pot the black: seven points.', ball: 'var(--ball-black)' },
  { id: 'scratch', title: 'Scratch', description: 'Send the white into a pocket. It happens.', ball: 'var(--ivory)' },
  { id: 'clearance', title: 'Clearance', description: 'Clear the whole table.', ball: 'var(--ball-yellow)' },
  { id: 'puzzle', title: 'Picture perfect', description: 'Solve the photo puzzle.', ball: 'var(--ball-green)' },
  { id: 'puzzle-fast', title: 'Speed solver', description: 'Solve the photo puzzle in under 40 moves.', ball: 'var(--ball-blue)' },
  { id: 'skills-5', title: 'Pocket full of skills', description: 'Pot five skills on the Skills table.', ball: 'var(--ball-brown)' },
  { id: 'console', title: 'Behind the scenes', description: 'Open the console.', ball: 'var(--ball-pink)' },
  { id: 'case', title: 'Reading the play', description: 'Open a case study.', ball: 'var(--ball-green)' },
];

const KEY = 'hall-achievements';
export const ACHIEVEMENT_EVENT = 'hall:achievement';

export function unlocked(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]') as string[]);
  } catch {
    return new Set();
  }
}

export function unlock(id: string) {
  if (typeof window === 'undefined') return;
  const have = unlocked();
  if (have.has(id)) return;
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  if (!def) return;
  have.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...have]));
  } catch {
    /* ignore: it still toasts this visit */
  }
  play('chime');
  window.dispatchEvent(new CustomEvent<Achievement>(ACHIEVEMENT_EVENT, { detail: def }));
}
