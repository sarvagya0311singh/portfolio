import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * The hero table. A full snooker rack (reds in a triangle, the colours on their
 * spots, the cue ball in the D) drawn on a canvas over the baize. Shortly after
 * load the cue ball breaks the pack; the balls spread, collide, and roll to a
 * stop on the cloth. After that, a mouse or pen pointer acts as an invisible cue:
 * nudge a ball and it rolls.
 *
 * Cost: the loop runs only while something is moving and the canvas is on
 * screen, then idles at zero work. Touch pointers never push (they scroll).
 * Reduced motion draws the unbroken rack once and never animates.
 */

type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  /** Snooker value: red 1 … black 7; the cue ball is 0 (potting it is a foul). */
  value: number;
  /** Where a colour (or the cue ball) is respotted after it's potted. Reds have none. */
  spot?: { x: number; y: number };
  state: 'table' | 'sinking' | 'gone';
  sink?: { t0: number; fx: number; fy: number; px: number; py: number };
  sprite?: HTMLCanvasElement;
};

/** Detail of the `hall:pot` event the hero scoreboard listens to. */
export type PotEvent =
  | { kind: 'pot'; points: number; color: string }
  | { kind: 'foul' }
  | { kind: 'clearance' }
  | { kind: 'reset' };

const VALUE: Record<string, number> = {
  '#c8323b': 1,
  '#f3c13a': 2,
  '#2f9e5f': 3,
  '#8a5432': 4,
  '#2f68cf': 5,
  '#ec8db0': 6,
  '#1b1b1b': 7,
  '#f4edda': 0,
};
/** The hero's mahogany rail covers the bottom 14px of the cloth. */
const RAIL = 14;
const SINK_MS = 380;
const FLASH_MS = 600;
const FLOAT_MS = 900;
const emit = (detail: PotEvent) => window.dispatchEvent(new CustomEvent('hall:pot', { detail }));

const COLORS = {
  red: '#c8323b',
  yellow: '#f3c13a',
  green: '#2f9e5f',
  brown: '#8a5432',
  blue: '#2f68cf',
  pink: '#ec8db0',
  black: '#1b1b1b',
  cue: '#f4edda',
};

const FRICTION = 0.984; // per 60fps frame: felt slows a ball over ~2–3s
const CUSHION = 0.72; // energy kept on a cushion bounce
const STOP = 0.03;

export function HeroCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let R = 16;
    let balls: Ball[] = [];
    let raf = 0;
    let visible = true;
    let last = 0;
    let breakTimer = 0;
    let rect = canvas.getBoundingClientRect();
    // Pockets: four corners and the middle of the top and bottom cushions.
    let pockets: { x: number; y: number }[] = [];
    let PR = 30; // drawn pocket radius
    const flashes: { x: number; y: number; t0: number; text: string; up: boolean }[] = [];
    let clearTimer = 0;
    /** Floor of the playing surface: the top edge of the bottom rail. */
    const floor = () => H - RAIL;
    const placePockets = () => {
      PR = R * 1.9;
      const f = floor();
      pockets = [
        { x: 0, y: 0 },
        { x: W / 2, y: 0 },
        { x: W, y: 0 },
        { x: 0, y: f },
        { x: W / 2, y: f },
        { x: W, y: f },
      ];
    };

    /** Pre-render one lit ball per colour so each frame is just drawImage calls. */
    const makeSprite = (color: string) => {
      const size = Math.ceil(R * 2 + 8);
      const c = document.createElement('canvas');
      c.width = size * dpr;
      c.height = size * dpr;
      const g = c.getContext('2d')!;
      g.scale(dpr, dpr);
      const cx = size / 2;
      // contact shadow on the cloth, offset away from the lamp
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath();
      g.ellipse(cx + R * 0.18, cx + R * 0.32, R * 0.98, R * 0.9, 0, 0, Math.PI * 2);
      g.fill();
      const body = g.createRadialGradient(cx - R * 0.3, cx - R * 0.38, R * 0.1, cx, cx, R);
      body.addColorStop(0, mix(color, '#ffffff', 0.45));
      body.addColorStop(0.45, color);
      body.addColorStop(1, mix(color, '#000000', 0.5));
      g.fillStyle = body;
      g.beginPath();
      g.arc(cx, cx, R, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath();
      g.ellipse(cx - R * 0.36, cx - R * 0.44, R * 0.2, R * 0.13, -0.6, 0, Math.PI * 2);
      g.fill();
      return c;
    };

    /**
     * Lay out a horizontal table inside the region the composition leaves free:
     * the right ~58% on wide screens, the top band on narrow ones.
     */
    const rack = () => {
      const wide = W >= 900;
      const x0 = wide ? W * 0.44 : W * 0.06;
      const x1 = wide ? W * 0.96 : W * 0.94;
      const yMid = wide ? H * 0.46 : H * 0.2;
      const span = x1 - x0;
      R = Math.max(9, Math.min(22, Math.min(span / 30, (wide ? H : H * 0.4) / 16)));

      const at = (fx: number, dy = 0, color: string): Ball => {
        const x = x0 + span * fx;
        const y = yMid + dy;
        return {
          x,
          y,
          vx: 0,
          vy: 0,
          color,
          value: VALUE[color] ?? 0,
          spot: { x, y },
          state: 'table',
        };
      };
      const d = R * 2.02;
      const list: Ball[] = [
        at(0.04, 0, COLORS.cue),
        at(0.16, -span * 0.11, COLORS.green),
        at(0.16, 0, COLORS.brown),
        at(0.16, span * 0.11, COLORS.yellow),
        at(0.48, 0, COLORS.blue),
        at(0.66, 0, COLORS.pink),
      ];
      // reds: a 4-row triangle (10 balls) behind the pink, apex toward the cue
      const apex = x0 + span * 0.66 + d;
      for (let row = 0; row < 4; row += 1) {
        for (let k = 0; k <= row; k += 1) {
          list.push({
            x: apex + row * d * 0.87,
            y: yMid + (k - row / 2) * d,
            vx: 0,
            vy: 0,
            color: COLORS.red,
            value: 1,
            state: 'table',
          });
        }
      }
      list.push(at(0.97, 0, COLORS.black));
      const sprites = new Map<string, HTMLCanvasElement>();
      for (const b of list) {
        if (!sprites.has(b.color)) sprites.set(b.color, makeSprite(b.color));
        b.sprite = sprites.get(b.color);
      }
      balls = list;
      placePockets();
    };

    const drawPockets = () => {
      for (const p of pockets) {
        // the hole: near-black, falling off to the cloth at its lip
        const g = ctx.createRadialGradient(p.x, p.y, PR * 0.2, p.x, p.y, PR);
        g.addColorStop(0, 'rgba(0,0,0,0.95)');
        g.addColorStop(0.72, 'rgba(3,8,6,0.9)');
        g.addColorStop(1, 'rgba(3,8,6,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, PR, 0, Math.PI * 2);
        ctx.fill();
        // leather/mahogany rim
        ctx.strokeStyle = 'rgba(90,48,28,0.9)';
        ctx.lineWidth = Math.max(2, R * 0.28);
        ctx.beginPath();
        ctx.arc(p.x, p.y, PR * 0.78, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      drawPockets();
      const now = performance.now();
      for (const b of balls) {
        if (b.state === 'gone') continue;
        const s = b.sprite!;
        const size = s.width / dpr;
        if (b.state === 'sinking' && b.sink) {
          // Drops into the pocket: accelerates toward the centre, shrinks, fades.
          const p = Math.min(1, (now - b.sink.t0) / SINK_MS);
          const e = p * p;
          const x = b.sink.fx + (b.sink.px - b.sink.fx) * Math.min(1, p * 1.8);
          const y = b.sink.fy + (b.sink.py - b.sink.fy) * Math.min(1, p * 1.8);
          const sz = size * (1 - 0.6 * e);
          ctx.globalAlpha = 1 - e;
          ctx.drawImage(s, x - sz / 2, y - sz / 2, sz, sz);
          ctx.globalAlpha = 1;
          continue;
        }
        ctx.drawImage(s, b.x - size / 2, b.y - size / 2, size, size);
      }
      // pocket flashes and floating "+N" / "Foul"
      for (const f of flashes) {
        const p = (now - f.t0) / FLASH_MS;
        if (p < 1) {
          ctx.strokeStyle = `rgba(243,193,58,${0.85 * (1 - p)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(f.x, f.y, PR * (0.8 + 0.6 * p), 0, Math.PI * 2);
          ctx.stroke();
        }
        const q = (now - f.t0) / FLOAT_MS;
        if (q < 1) {
          const rise = (1 - Math.pow(1 - q, 3)) * R * 3.2;
          const ty = f.up ? f.y - PR - rise : f.y + PR + rise;
          ctx.globalAlpha = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85;
          ctx.font = `800 ${Math.round(R * 1.5)}px 'Big Shoulders', 'Arial Narrow', sans-serif`;
          ctx.textAlign = f.x < PR * 2 ? 'left' : f.x > W - PR * 2 ? 'right' : 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = f.text.startsWith('+') ? '#f3c13a' : '#ff9b9b';
          const tx = f.x < PR * 2 ? f.x + PR * 0.6 : f.x > W - PR * 2 ? f.x - PR * 0.6 : f.x;
          ctx.fillText(f.text, tx, ty);
          ctx.globalAlpha = 1;
        }
      }
    };

    /** Put a potted colour (or the cue ball) back on its spot, or as near as is free. */
    const respot = (b: Ball) => {
      if (!b.spot) return;
      let x = b.spot.x;
      const y = b.spot.y;
      for (let tries = 0; tries < 20; tries += 1) {
        const clash = balls.some(
          (o) => o !== b && o.state === 'table' && Math.hypot(o.x - x, o.y - y) < R * 2.05
        );
        if (!clash) break;
        x += R * 2.1 * (tries % 2 === 0 ? 1 : -1) * (tries + 1);
        x = Math.max(R, Math.min(W - R, x));
      }
      b.x = x;
      b.y = y;
      b.vx = 0;
      b.vy = 0;
      b.state = 'table';
      b.sink = undefined;
    };

    const pot = (b: Ball, p: { x: number; y: number }, now: number) => {
      b.state = 'sinking';
      b.sink = { t0: now, fx: b.x, fy: b.y, px: p.x, py: p.y };
      b.vx = 0;
      b.vy = 0;
      const foul = b.value === 0;
      flashes.push({ x: p.x, y: p.y, t0: now, text: foul ? 'Foul' : `+${b.value}`, up: p.y > 0 });
      emit(foul ? { kind: 'foul' } : { kind: 'pot', points: b.value, color: b.color });
    };

    /** Advance sinking balls, retire old flashes, handle a cleared table. Returns true while busy. */
    const settle = (now: number) => {
      let busy = false;
      for (const b of balls) {
        if (b.state !== 'sinking' || !b.sink) continue;
        busy = true;
        if (now - b.sink.t0 >= SINK_MS) {
          // Reds stay down; colours go back on their spots while reds remain
          // (as in snooker); the cue ball always comes back.
          const redsLeft = balls.some((o) => o.value === 1 && o.state !== 'gone');
          if (b.value === 0 || (b.value > 1 && redsLeft)) respot(b);
          else b.state = 'gone';
        }
      }
      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        if (now - flashes[i]!.t0 > FLOAT_MS) flashes.splice(i, 1);
        else busy = true;
      }
      const left = balls.filter((o) => o.value > 0 && o.state !== 'gone').length;
      if (left === 0 && !clearTimer) {
        emit({ kind: 'clearance' });
        clearTimer = window.setTimeout(() => {
          clearTimer = 0;
          rack();
          emit({ kind: 'reset' });
          draw();
          breakTimer = window.setTimeout(strike, 900);
        }, 1600);
      }
      return busy;
    };

    const step = (k: number) => {
      let moving = false;
      const f = Math.pow(FRICTION, k);
      const now = performance.now();
      const f0 = floor();
      for (const b of balls) {
        if (b.state !== 'table') continue;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.vx *= f;
        b.vy *= f;
        if (Math.abs(b.vx) < STOP) b.vx = 0;
        if (Math.abs(b.vy) < STOP) b.vy = 0;
        if (b.x < R || b.x > W - R) {
          b.x = Math.max(R, Math.min(W - R, b.x));
          b.vx = -b.vx * CUSHION;
        }
        if (b.y < R || b.y > f0 - R) {
          b.y = Math.max(R, Math.min(f0 - R, b.y));
          b.vy = -b.vy * CUSHION;
        }
        // In a pocket's mouth? Then it's down.
        for (const p of pockets) {
          if (Math.hypot(b.x - p.x, b.y - p.y) < PR - R * 0.3) {
            pot(b, p, now);
            break;
          }
        }
        if (b.vx || b.vy) moving = true;
      }
      // equal-mass elastic collisions
      for (let i = 0; i < balls.length; i += 1) {
        const a = balls[i]!;
        if (a.state !== 'table') continue;
        for (let j = i + 1; j < balls.length; j += 1) {
          const c = balls[j]!;
          if (c.state !== 'table') continue;
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist === 0 || dist >= R * 2) continue;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = R * 2 - dist;
          a.x -= (nx * overlap) / 2;
          a.y -= (ny * overlap) / 2;
          c.x += (nx * overlap) / 2;
          c.y += (ny * overlap) / 2;
          const rel = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
          if (rel <= 0) continue;
          const imp = rel * 0.96;
          a.vx -= imp * nx;
          a.vy -= imp * ny;
          c.vx += imp * nx;
          c.vy += imp * ny;
          moving = true;
        }
      }
      return moving;
    };

    const loop = (t: number) => {
      raf = 0;
      if (!visible) return;
      const k = last ? Math.min(3, (t - last) / 16.67) : 1;
      last = t;
      // sub-step so a hard break never tunnels through the pack
      const n = 3;
      let moving = false;
      for (let i = 0; i < n; i += 1) moving = step(k / n) || moving;
      moving = settle(t) || moving;
      draw();
      if (moving) raf = requestAnimationFrame(loop);
      else last = 0;
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      rect = canvas.getBoundingClientRect();
      const widthChanged = Math.abs(rect.width - W) > 1;
      W = rect.width;
      H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Phones fire height-only resizes as the URL bar slides; keep the table
      // as it lies (just clamp to the cushions) instead of re-racking it.
      if (widthChanged || balls.length === 0) {
        rack();
      } else {
        placePockets();
        for (const b of balls) b.y = Math.max(R, Math.min(floor() - R, b.y));
      }
      draw();
    };

    resize();
    if (reduced) {
      const onResize = () => resize();
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    // The break: the cue ball is struck into the apex of the reds.
    const strike = () => {
      const cue = balls[0];
      const apex = balls[6];
      if (!cue || !apex) return;
      const dx = apex.x - cue.x;
      const dy = apex.y - cue.y + R * 0.35; // a touch of side, so the pack spreads unevenly
      const d = Math.hypot(dx, dy) || 1;
      const speed = Math.max(14, Math.min(26, W / 55));
      cue.vx = (dx / d) * speed;
      cue.vy = (dy / d) * speed;
      wake();
    };
    breakTimer = window.setTimeout(strike, 650);

    // The console's `rack` command: rack the balls again and break once more.
    const onRerack = () => {
      clearTimeout(breakTimer);
      clearTimeout(clearTimer);
      clearTimer = 0;
      flashes.length = 0;
      rack();
      emit({ kind: 'reset' });
      draw();
      breakTimer = window.setTimeout(strike, 700);
    };
    window.addEventListener('hall:rerack', onRerack);

    // A mouse/pen pointer is an invisible cue ball.
    let px = -1e4;
    let py = -1e4;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !visible) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const first = px < -1e3;
      const vx = x - px;
      const vy = y - py;
      px = x;
      py = y;
      if (first) return;
      const speed = Math.min(18, Math.hypot(vx, vy) * 0.5);
      if (speed < 0.5) return;
      const reach = R * 1.9;
      for (const b of balls) {
        if (b.state !== 'table') continue;
        const dx = b.x - x;
        const dy = b.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < reach) {
          b.vx += (dx / dist) * speed;
          b.vy += (dy / dist) * speed;
          wake();
        }
      }
    };

    let resizeT = 0;
    const onResize = () => {
      clearTimeout(resizeT);
      resizeT = window.setTimeout(resize, 150);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) {
          last = 0;
          wake();
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });
    const onScroll = () => {
      rect = canvas.getBoundingClientRect();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      clearTimeout(breakTimer);
      clearTimeout(clearTimer);
      clearTimeout(resizeT);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hall:rerack', onRerack);
    };
  }, [reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

/** Mix two #rrggbb colours; t=0 → a, t=1 → b. */
function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) =>
    Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t)
      .toString(16)
      .padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}
