import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * The cue-ball cursor (mouse and trackpad only).
 *
 * - A small ivory dot sits exactly on the pointer, with no lag, so aiming stays precise.
 * - A ring trails it on a critically damped follow and grows over anything
 *   clickable. Elements can name their action with `data-cursor="Open case"`,
 *   and the ring becomes a labelled pill.
 * - `mix-blend-mode: difference` keeps both visible on baize, hall and ivory.
 *
 * Touch, coarse pointers and reduced motion keep the native cursor and render nothing.
 * The follow loop runs only while the ring is catching up, then idles.
 */
export function Cursor() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState<'idle' | 'hover' | 'label' | 'down' | 'plain'>('idle');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cue-cursor');

    const target = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let raf = 0;
    let lastMode = 'idle';
    let pressed = false;

    // Frame-rate independent follow: the same feel at 60Hz and 120Hz, and quick
    // enough (≈90% of the way in ~80ms) that the ring reads as attached.
    let last = 0;
    const follow = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(64, t - last) : 16.67;
      last = t;
      const a = 1 - Math.pow(1 - 0.42, dt / 16.67);
      ring.x += (target.x - ring.x) * a;
      ring.y += (target.y - ring.y) * a;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      }
      if (Math.abs(target.x - ring.x) > 0.1 || Math.abs(target.y - ring.y) > 0.1) {
        raf = requestAnimationFrame(follow);
      } else {
        last = 0;
      }
    };

    const resolve = (el: Element | null) => {
      // Over the snooker table only the precise dot shows, so the ring never
      // hides the ball you are aiming at.
      if (el?.closest('[data-cursor-plain]')) return { mode: 'plain' as const, label: '' };
      const labelled = el?.closest<HTMLElement>('[data-cursor]');
      if (labelled) return { mode: 'label' as const, label: labelled.dataset.cursor ?? '' };
      const interactive = el?.closest('a, button, [role="button"], label, summary, input, textarea, select');
      return { mode: interactive ? ('hover' as const) : ('idle' as const), label: '' };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      // First move: start the ring on the pointer instead of flying in from a corner.
      if (ring.x < -50) {
        ring.x = e.clientX;
        ring.y = e.clientY;
      }
      setVisible(true);
      const r = resolve(e.target as Element);
      const next = pressed && r.mode !== 'plain' ? 'down' : r.mode;
      if (next !== lastMode) {
        lastMode = next;
        setMode(next);
      }
      setLabel((prev) => (prev === r.label ? prev : r.label));
      if (!raf) raf = requestAnimationFrame(follow);
    };
    const onDown = (e: PointerEvent) => {
      pressed = true;
      const plain = (e.target as Element | null)?.closest?.('[data-cursor-plain]');
      lastMode = plain ? 'plain' : 'down';
      setMode(plain ? 'plain' : 'down');
    };
    const onUp = (e: PointerEvent) => {
      pressed = false;
      const r = resolve(e.target as Element);
      lastMode = r.mode;
      setMode(r.mode);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cue-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className={`cue-cursor ${visible ? 'is-visible' : ''}`} data-mode={mode}>
      <div ref={ringRef} className="cue-cursor__ring">
        <span className="cue-cursor__shape">
          <span className="cue-cursor__label">{label}</span>
        </span>
      </div>
      <div ref={dotRef} className="cue-cursor__dot" />
    </div>
  );
}
