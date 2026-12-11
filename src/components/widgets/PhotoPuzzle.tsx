import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { FlipNumber } from '@/components/primitives/FlipNumber';
import { play } from '@/lib/sound';
import { unlock } from '@/lib/achievements';

/**
 * The About photo, as a sliding puzzle.
 *
 * At rest it is just the photo. "Play" cuts it into a 3 × 3 grid, takes out
 * the bottom-right tile and shuffles the rest. Click (or tap) a tile next to
 * the gap to slide it in, or use the arrow keys, which slide a tile *into*
 * the gap from that side. Rebuild the photo to win; moves, time and your best
 * are tracked. "Peek" shows the original while held.
 *
 * Shuffles are random walks from the solved state, so every board is
 * solvable. Reduced motion: tiles jump instead of slide.
 */

const N = 3;
const SIZE = N * N;
const EMPTY = SIZE - 1; // the tile left out (bottom-right)

type Phase = 'photo' | 'playing' | 'solved';

const solved = () => Array.from({ length: SIZE }, (_, i) => i);
const isSolved = (b: number[]) => b.every((t, i) => t === i);
const neighbours = (pos: number) => {
  const r = Math.floor(pos / N);
  const c = pos % N;
  const out: number[] = [];
  if (r > 0) out.push(pos - N);
  if (r < N - 1) out.push(pos + N);
  if (c > 0) out.push(pos - 1);
  if (c < N - 1) out.push(pos + 1);
  return out;
};

function shuffle(): number[] {
  const b = solved();
  let gap = b.indexOf(EMPTY);
  let prev = -1;
  for (let i = 0; i < 90 || isSolved(b); i += 1) {
    const options = neighbours(gap).filter((p) => p !== prev);
    const pick = options[Math.floor(Math.random() * options.length)]!;
    [b[gap], b[pick]] = [b[pick]!, b[gap]!];
    prev = gap;
    gap = pick;
  }
  return b;
}

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function PhotoPuzzle({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  const [phase, setPhase] = useState<Phase>('photo');
  const [board, setBoard] = useState<number[]>(solved);
  const [moves, setMoves] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [peek, setPeek] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const b = Number(localStorage.getItem('hall-puzzle-best') || 0);
      if (b) setBest(b);
    } catch {
      /* storage blocked */
    }
  }, []);

  // Tick the clock while a game is running.
  useEffect(() => {
    if (phase !== 'playing' || startedAt === null) return;
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt), 250);
    return () => clearInterval(id);
  }, [phase, startedAt]);

  const start = () => {
    setBoard(shuffle());
    setMoves(0);
    setElapsed(0);
    setStartedAt(null);
    setPhase('playing');
    requestAnimationFrame(() => boardRef.current?.focus({ preventScroll: true }));
  };

  const slide = useCallback(
    (pos: number) => {
      if (phase !== 'playing') return;
      const gap = board.indexOf(EMPTY);
      if (!neighbours(gap).includes(pos)) return;
      const next = board.slice();
      [next[gap], next[pos]] = [next[pos]!, next[gap]!];
      setBoard(next);
      setMoves((m) => m + 1);
      play('tick');
      const t0 = startedAt ?? Date.now();
      if (startedAt === null) setStartedAt(t0);
      if (isSolved(next)) {
        const total = Date.now() - t0;
        setElapsed(total);
        setPhase('solved');
        const m = moves + 1;
        unlock('puzzle');
        if (m < 40) unlock('puzzle-fast');
        if (best === null || m < best) {
          setBest(m);
          try {
            localStorage.setItem('hall-puzzle-best', String(m));
          } catch {
            /* ignore */
          }
        }
      }
    },
    [board, phase, startedAt, moves, best]
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (phase !== 'playing') return;
    const gap = board.indexOf(EMPTY);
    const r = Math.floor(gap / N);
    const c = gap % N;
    // An arrow slides the tile on the opposite side of the gap into it.
    const from: Record<string, number | null> = {
      ArrowLeft: c < N - 1 ? gap + 1 : null,
      ArrowRight: c > 0 ? gap - 1 : null,
      ArrowUp: r < N - 1 ? gap + N : null,
      ArrowDown: r > 0 ? gap - N : null,
    };
    const pos = from[e.key];
    if (pos === undefined) return;
    e.preventDefault();
    if (pos !== null) slide(pos);
  };

  const gap = board.indexOf(EMPTY);
  const movable = new Set(phase === 'playing' ? neighbours(gap) : []);

  return (
    <figure className="puzzle">
      <div className={cn('puzzle-frame', phase !== 'photo' && 'is-game')}>
        <div
          ref={boardRef}
          className={cn('puzzle-board', `is-${phase}`, peek && 'is-peek')}
          tabIndex={phase === 'playing' ? 0 : -1}
          onKeyDown={onKey}
          role={phase === 'playing' ? 'group' : undefined}
          aria-label={
            phase === 'playing'
              ? 'Sliding puzzle of the photo. Use the arrow keys to slide a tile into the gap, or click a tile next to it.'
              : undefined
          }
          style={{ '--img': `url(${src})` } as CSSProperties}
        >
          {/* The whole photo: shown at rest, while peeking, and once solved. */}
          <img src={src} alt={alt} className="puzzle-photo" loading="lazy" decoding="async" />

          {phase !== 'photo' &&
            board.map((tile, pos) => {
              if (tile === EMPTY && phase === 'playing') return null;
              const r = Math.floor(pos / N);
              const c = pos % N;
              const tr = Math.floor(tile / N);
              const tc = tile % N;
              return (
                <button
                  key={tile}
                  type="button"
                  tabIndex={-1}
                  className={cn(
                    'puzzle-tile',
                    movable.has(pos) && 'is-movable',
                    tile === EMPTY && 'is-last'
                  )}
                  style={
                    {
                      '--x': c,
                      '--y': r,
                      '--bx': `${tc * 50}%`,
                      '--by': `${tr * 50}%`,
                    } as CSSProperties
                  }
                  onClick={() => slide(pos)}
                  aria-label={`Tile ${tile + 1}`}
                  aria-disabled={!movable.has(pos)}
                />
              );
            })}

          {phase === 'photo' && (
            <button type="button" className="puzzle-play" onClick={start}>
              <span className="puzzle-play__grid" aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} />
                ))}
              </span>
              Play the photo puzzle
            </button>
          )}

          {phase === 'solved' && (
            <div className="puzzle-win" role="status">
              <strong>Solved!</strong>
              <span>
                {moves} moves · {fmt(elapsed)}
              </span>
            </div>
          )}
        </div>
      </div>

      <figcaption className="puzzle-bar">
        {phase === 'photo' ? (
          <span className="font-mono text-xs text-muted tnum">{caption}</span>
        ) : (
          <>
            <dl className="puzzle-stats">
              <div>
                <dt>Moves</dt>
                <dd>
                  <FlipNumber value={moves} />
                </dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>
                  <FlipNumber value={fmt(elapsed)} />
                </dd>
              </div>
              <div>
                <dt>Best</dt>
                <dd>
                  <FlipNumber value={best ?? '–'} />
                </dd>
              </div>
            </dl>
            <div className="puzzle-actions">
              {phase === 'playing' && (
                <button
                  type="button"
                  className="puzzle-btn"
                  onPointerDown={() => setPeek(true)}
                  onPointerUp={() => setPeek(false)}
                  onPointerLeave={() => setPeek(false)}
                  onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setPeek(true)}
                  onKeyUp={() => setPeek(false)}
                >
                  Hold to peek
                </button>
              )}
              <button type="button" className="puzzle-btn" onClick={start}>
                {phase === 'solved' ? 'Play again' : 'Shuffle'}
              </button>
            </div>
          </>
        )}
      </figcaption>
    </figure>
  );
}
