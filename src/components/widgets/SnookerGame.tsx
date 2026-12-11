import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { FlipNumber } from '@/components/primitives/FlipNumber';
import { play as sfx } from '@/lib/sound';
import { unlock } from '@/lib/achievements';

/**
 * A playable snooker table.
 *
 * - Press "Play" to take the table (so the page never traps your scroll).
 * - Only the white is struck. Aim by pointing (mouse) or dragging (touch) from
 *   the white; press and hold to build power (the meter swings), release to shoot.
 *   Keyboard: ←/→ aim (Shift for fine), hold Space to power, release to shoot.
 * - Potted balls drop out of play and score their value: red 1, yellow 2,
 *   green 3, brown 4, blue 5, pink 6, black 7. Potting the white is a foul (−4)
 *   and it comes back in the D. Clear the table to finish; Restart re-racks.
 *
 * Physics run in table units (a 1000 × 500 cloth, like a 12 × 6 ft table) and
 * the canvas scales them, so the game is the same at any size. The loop only
 * runs while balls are moving or you are aiming.
 */

const L = 1000;
const HT = 500;
const BR = 13; // ball radius
const FRICTION = 0.98; // per 60fps frame: a full-power shot travels ~1.5 table lengths and stops in ~5s
const CUSHION = 0.76;
const STOP = 0.06;
const MAX_SPEED = 30;
const POWER_PERIOD = 1500; // ms for the power meter to swing 0 → 1 → 0

type Kind = 'cue' | 'red' | 'yellow' | 'green' | 'brown' | 'blue' | 'pink' | 'black';
type Ball = {
  id: number;
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: 'table' | 'sinking' | 'potted';
  sink?: { t0: number; fx: number; fy: number; px: number; py: number };
};
type Pocket = { x: number; y: number; r: number };
type Flash = { x: number; y: number; t0: number; text: string; good: boolean };

const COLOR: Record<Kind, string> = {
  cue: '#f4edda',
  red: '#c8323b',
  yellow: '#f3c13a',
  green: '#2f9e5f',
  brown: '#8a5432',
  blue: '#2f68cf',
  pink: '#ec8db0',
  black: '#1b1b1b',
};
const VALUE: Record<Kind, number> = {
  cue: 0,
  red: 1,
  yellow: 2,
  green: 3,
  brown: 4,
  blue: 5,
  pink: 6,
  black: 7,
};

// Standard spots on a horizontal table (baulk on the left).
const BAULK_X = L * 0.205;
const D_R = L * 0.083;
const SPOT: Record<Exclude<Kind, 'cue' | 'red'>, { x: number; y: number }> = {
  yellow: { x: BAULK_X, y: HT / 2 + D_R },
  brown: { x: BAULK_X, y: HT / 2 },
  green: { x: BAULK_X, y: HT / 2 - D_R },
  blue: { x: L / 2, y: HT / 2 },
  pink: { x: L * 0.75, y: HT / 2 },
  black: { x: L * 0.909, y: HT / 2 },
};
const CUE_START = { x: BAULK_X - D_R * 0.55, y: HT / 2 + D_R * 0.35 };

const POCKETS: Pocket[] = [
  { x: 0, y: 0, r: 27 },
  { x: L / 2, y: -4, r: 23 },
  { x: L, y: 0, r: 27 },
  { x: 0, y: HT, r: 27 },
  { x: L / 2, y: HT + 4, r: 23 },
  { x: L, y: HT, r: 27 },
];

function rack(): Ball[] {
  let id = 0;
  const balls: Ball[] = [{ id: id++, kind: 'cue', ...CUE_START, vx: 0, vy: 0, state: 'table' }];
  (['yellow', 'green', 'brown', 'blue', 'pink', 'black'] as const).forEach((k) =>
    balls.push({ id: id++, kind: k, ...SPOT[k], vx: 0, vy: 0, state: 'table' })
  );
  // 15 reds in a triangle, apex just behind the pink.
  const d = BR * 2.02;
  const apex = SPOT.pink.x + BR * 2 + 1;
  for (let row = 0; row < 5; row += 1) {
    for (let k = 0; k <= row; k += 1) {
      balls.push({
        id: id++,
        kind: 'red',
        x: apex + row * d * 0.866,
        y: HT / 2 + (k - row / 2) * d,
        vx: 0,
        vy: 0,
        state: 'table',
      });
    }
  }
  return balls;
}

type Stats = { score: number; shots: number; left: number; best: number };
type Status = { text: string; tone: 'info' | 'good' | 'bad' };

export function SnookerGame({ onPlayingChange }: { onPlayingChange?: (on: boolean) => void }) {
  const clothRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [stats, setStats] = useState<Stats>({ score: 0, shots: 0, left: 21, best: 0 });
  const [status, setStatus] = useState<Status>({
    text: 'Press Play, then aim from the white ball.',
    tone: 'info',
  });
  const [power, setPower] = useState(0);
  const api = useRef<{ restart: () => void; focus: () => void; replay: () => void } | null>(null);
  const [canReplay, setCanReplay] = useState(false);
  const [replaying, setReplaying] = useState(false);

  // Best score, per browser.
  useEffect(() => {
    try {
      const b = Number(localStorage.getItem('hall-snooker-best') || 0);
      if (b) setStats((s) => ({ ...s, best: b }));
    } catch {
      /* storage blocked */
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const cloth = clothRef.current;
    const table = tableRef.current;
    if (!canvas || !cloth || !table) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let scale = 1; // css px per table unit
    let cssW = 0;
    let cssH = 0;
    let balls = rack();
    let flashes: Flash[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;
    let score = 0;
    let shots = 0;
    let best = 0;
    try {
      best = Number(localStorage.getItem('hall-snooker-best') || 0);
    } catch {
      /* ignore */
    }

    // Aim / power state
    let aimAngle = Math.PI; // pointing left at the reds? start toward the pack
    let aimFromPointer = false;
    let charging = false;
    let chargeT0 = 0;
    let curPower = 0;
    let rolling = false;
    let active = false;
    let potsThisShot: Kind[] = [];
    // Shot replay: every frame of the current shot is recorded; a shot that
    // pots something can be replayed at half speed with trails.
    type Frame = { id: number; x: number; y: number; on: boolean }[];
    let recording: Frame[] = [];
    let lastShot: Frame[] = [];
    let replay: { frames: Frame[]; i: number } | null = null;
    const snapshot = (): Frame =>
      balls.map((b) => ({ id: b.id, x: b.x, y: b.y, on: b.state === 'table' }));
    let foulThisShot = false;

    const cue = () => balls.find((b) => b.kind === 'cue')!;
    const left = () => balls.filter((b) => b.kind !== 'cue' && b.state !== 'potted').length;
    const publish = () => setStats({ score, shots, left: left(), best });

    // ── sprites ────────────────────────────────────────────────────────────
    const sprites = new Map<Kind, HTMLCanvasElement>();
    const makeSprites = () => {
      sprites.clear();
      const R = BR * scale;
      (Object.keys(COLOR) as Kind[]).forEach((k) => {
        const size = Math.ceil(R * 2 + 6);
        const c = document.createElement('canvas');
        c.width = size * dpr;
        c.height = size * dpr;
        const g = c.getContext('2d')!;
        g.scale(dpr, dpr);
        const cx = size / 2;
        g.fillStyle = 'rgba(0,0,0,0.38)';
        g.beginPath();
        g.ellipse(cx + R * 0.16, cx + R * 0.3, R * 0.98, R * 0.9, 0, 0, Math.PI * 2);
        g.fill();
        const body = g.createRadialGradient(cx - R * 0.3, cx - R * 0.38, R * 0.1, cx, cx, R);
        body.addColorStop(0, mix(COLOR[k], '#ffffff', 0.45));
        body.addColorStop(0.45, COLOR[k]);
        body.addColorStop(1, mix(COLOR[k], '#000000', 0.5));
        g.fillStyle = body;
        g.beginPath();
        g.arc(cx, cx, R, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.ellipse(cx - R * 0.36, cx - R * 0.44, R * 0.22, R * 0.14, -0.6, 0, Math.PI * 2);
        g.fill();
        sprites.set(k, c);
      });
    };

    // ── geometry helpers ───────────────────────────────────────────────────
    /** First thing the white would hit along the aim: a ball (with ghost) or a cushion. */
    const traceAim = () => {
      const c = cue();
      const dx = Math.cos(aimAngle);
      const dy = Math.sin(aimAngle);
      let best_t = Infinity;
      let hit: Ball | null = null;
      for (const b of balls) {
        if (b === c || b.state !== 'table') continue;
        const ox = c.x - b.x;
        const oy = c.y - b.y;
        const bq = ox * dx + oy * dy;
        const cq = ox * ox + oy * oy - 2 * BR * (2 * BR);
        const disc = bq * bq - cq;
        if (disc < 0) continue;
        const t = -bq - Math.sqrt(disc);
        if (t > 0 && t < best_t) {
          best_t = t;
          hit = b;
        }
      }
      // cushion distance
      const tx = dx > 0 ? (L - BR - c.x) / dx : dx < 0 ? (BR - c.x) / dx : Infinity;
      const ty = dy > 0 ? (HT - BR - c.y) / dy : dy < 0 ? (BR - c.y) / dy : Infinity;
      const tw = Math.min(tx, ty);
      if (!hit || tw < best_t)
        return { t: tw, ball: null as Ball | null, gx: c.x + dx * tw, gy: c.y + dy * tw };
      return { t: best_t, ball: hit, gx: c.x + dx * best_t, gy: c.y + dy * best_t };
    };

    // ── drawing ────────────────────────────────────────────────────────────
    const S = (v: number) => v * scale;
    const drawCloth = () => {
      // markings: baulk line, D and spots (faint chalk)
      ctx.strokeStyle = 'rgba(244,237,218,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(S(BAULK_X), 0);
      ctx.lineTo(S(BAULK_X), S(HT));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(S(BAULK_X), S(HT / 2), S(D_R), Math.PI / 2, (Math.PI * 3) / 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(244,237,218,0.28)';
      for (const p of Object.values(SPOT)) {
        ctx.beginPath();
        ctx.arc(S(p.x), S(p.y), Math.max(1, S(1.6)), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawAim = (now: number) => {
      const c = cue();
      if (!active || rolling || c.state !== 'table') return;
      const dx = Math.cos(aimAngle);
      const dy = Math.sin(aimAngle);
      const tr = traceAim();
      // guide line
      ctx.save();
      ctx.setLineDash([S(6), S(6)]);
      ctx.strokeStyle = 'rgba(244,237,218,0.55)';
      ctx.lineWidth = Math.max(1, S(1.4));
      ctx.beginPath();
      ctx.moveTo(S(c.x + dx * BR), S(c.y + dy * BR));
      ctx.lineTo(S(tr.gx), S(tr.gy));
      ctx.stroke();
      ctx.restore();
      // ghost ball + object ball direction
      ctx.strokeStyle = 'rgba(244,237,218,0.7)';
      ctx.lineWidth = Math.max(1, S(1.2));
      ctx.beginPath();
      ctx.arc(S(tr.gx), S(tr.gy), S(BR), 0, Math.PI * 2);
      ctx.stroke();
      if (tr.ball) {
        const ox = tr.ball.x - tr.gx;
        const oy = tr.ball.y - tr.gy;
        const d = Math.hypot(ox, oy) || 1;
        ctx.strokeStyle = 'rgba(243,193,58,0.8)';
        ctx.lineWidth = Math.max(1, S(2));
        ctx.beginPath();
        ctx.moveTo(S(tr.ball.x), S(tr.ball.y));
        ctx.lineTo(S(tr.ball.x + (ox / d) * 70), S(tr.ball.y + (oy / d) * 70));
        ctx.stroke();
      }
      // the cue stick, drawn back from the white by the current power
      const p = charging ? powerAt(now) : 0;
      const gap = BR + 6 + p * 55;
      const len = 330;
      const sx = c.x - dx * gap;
      const sy = c.y - dy * gap;
      const ex = c.x - dx * (gap + len);
      const ey = c.y - dy * (gap + len);
      const grad = ctx.createLinearGradient(S(sx), S(sy), S(ex), S(ey));
      grad.addColorStop(0, '#f4edda');
      grad.addColorStop(0.03, '#f4edda');
      grad.addColorStop(0.035, '#2a5bb8');
      grad.addColorStop(0.06, '#2a5bb8');
      grad.addColorStop(0.065, '#d9b98a');
      grad.addColorStop(0.62, '#b07a45');
      grad.addColorStop(0.64, '#1b1b1b');
      grad.addColorStop(1, '#3b1e12');
      ctx.strokeStyle = grad;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(2, S(7));
      ctx.beginPath();
      ctx.moveTo(S(sx), S(sy));
      ctx.lineTo(S(ex), S(ey));
      ctx.stroke();
      ctx.lineCap = 'butt';
    };

    const drawReplay = () => {
      if (!replay) return;
      const idx = Math.min(replay.frames.length - 1, Math.floor(replay.i));
      const frame = replay.frames[idx]!;
      // trails: the path each ball has taken so far, fading toward the start
      for (const b of frame) {
        const kind = balls.find((x) => x.id === b.id)?.kind ?? 'red';
        const first = replay.frames[0]!.find((f) => f.id === b.id)!;
        if (Math.hypot(first.x - b.x, first.y - b.y) < 2) continue;
        ctx.strokeStyle = kind === 'cue' ? 'rgba(244,237,218,0.55)' : `${COLOR[kind]}aa`;
        ctx.lineWidth = Math.max(1.5, S(3));
        ctx.lineCap = 'round';
        ctx.beginPath();
        let started = false;
        for (let j = 0; j <= idx; j += 2) {
          const p = replay.frames[j]!.find((f) => f.id === b.id)!;
          if (!started) ctx.moveTo(S(p.x), S(p.y));
          else ctx.lineTo(S(p.x), S(p.y));
          started = true;
          if (!p.on) break;
        }
        ctx.stroke();
      }
      for (const b of frame) {
        if (!b.on) continue;
        const kind = balls.find((x) => x.id === b.id)?.kind ?? 'red';
        const sp = sprites.get(kind)!;
        const size = sp.width / dpr;
        ctx.drawImage(sp, S(b.x) - size / 2, S(b.y) - size / 2, size, size);
      }
      ctx.font = `800 ${Math.round(S(26))}px 'Big Shoulders', 'Arial Narrow', sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(243,193,58,0.95)';
      ctx.fillText('REPLAY · ½ SPEED', S(24), S(18));
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, cssW, cssH);
      drawCloth();
      if (replay) {
        drawReplay();
        return;
      }
      const R = BR * scale;
      for (const b of balls) {
        if (b.state === 'potted') continue;
        const sp = sprites.get(b.kind)!;
        const size = sp.width / dpr;
        if (b.state === 'sinking' && b.sink) {
          const p = Math.min(1, (now - b.sink.t0) / 380);
          const e = p * p;
          const x = b.sink.fx + (b.sink.px - b.sink.fx) * Math.min(1, p * 1.8);
          const y = b.sink.fy + (b.sink.py - b.sink.fy) * Math.min(1, p * 1.8);
          const sz = size * (1 - 0.6 * e);
          ctx.globalAlpha = 1 - e;
          ctx.drawImage(sp, S(x) - sz / 2, S(y) - sz / 2, sz, sz);
          ctx.globalAlpha = 1;
          continue;
        }
        ctx.drawImage(sp, S(b.x) - size / 2, S(b.y) - size / 2, size, size);
      }
      drawAim(now);
      // flashes: ring at the pocket + floating points
      flashes = flashes.filter((f) => now - f.t0 < 1000);
      for (const f of flashes) {
        const p = (now - f.t0) / 600;
        if (p < 1) {
          ctx.strokeStyle = f.good
            ? `rgba(243,193,58,${0.9 * (1 - p)})`
            : `rgba(255,123,123,${0.9 * (1 - p)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(S(f.x), S(f.y), S(26) * (0.8 + 0.7 * p), 0, Math.PI * 2);
          ctx.stroke();
        }
        const q = (now - f.t0) / 1000;
        const rise = (1 - Math.pow(1 - q, 3)) * 46;
        const y = f.y < HT / 2 ? f.y + 34 + rise : f.y - 34 - rise;
        const x = Math.max(30, Math.min(L - 30, f.x));
        ctx.globalAlpha = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85;
        ctx.font = `800 ${Math.round(R * 2)}px 'Big Shoulders', 'Arial Narrow', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = f.good ? '#f3c13a' : '#ff9b9b';
        ctx.fillText(f.text, S(x), S(y));
        ctx.globalAlpha = 1;
      }
    };

    // ── physics ────────────────────────────────────────────────────────────
    const respotCue = (b: Ball) => {
      const x = CUE_START.x;
      let y = CUE_START.y;
      for (let i = 0; i < 24; i += 1) {
        const clash = balls.some(
          (o) => o !== b && o.state === 'table' && Math.hypot(o.x - x, o.y - y) < BR * 2.1
        );
        if (!clash) break;
        y = CUE_START.y + (i % 2 ? -1 : 1) * Math.ceil((i + 1) / 2) * BR * 2.2;
        y = Math.max(BR, Math.min(HT - BR, y));
      }
      Object.assign(b, { x, y, vx: 0, vy: 0, state: 'table', sink: undefined });
    };

    const step = (k: number, now: number) => {
      let moving = false;
      const f = Math.pow(FRICTION, k);
      for (const b of balls) {
        if (b.state !== 'table') continue;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.vx *= f;
        b.vy *= f;
        if (Math.hypot(b.vx, b.vy) < STOP) {
          b.vx = 0;
          b.vy = 0;
        }
        // pockets first: a ball in a pocket's jaws drops instead of bouncing
        let near = false;
        for (const p of POCKETS) {
          const d = Math.hypot(b.x - p.x, b.y - p.y);
          if (d < p.r) {
            b.state = 'sinking';
            b.sink = { t0: now, fx: b.x, fy: b.y, px: p.x, py: p.y };
            b.vx = 0;
            b.vy = 0;
            if (b.kind === 'cue') {
              foulThisShot = true;
              sfx('foul');
              flashes.push({ x: p.x, y: p.y, t0: now, text: 'Foul −4', good: false });
            } else {
              potsThisShot.push(b.kind);
              sfx('pot');
              flashes.push({ x: p.x, y: p.y, t0: now, text: `+${VALUE[b.kind]}`, good: true });
            }
            break;
          }
          if (d < p.r + BR * 1.1) near = true;
        }
        if (b.state !== 'table') continue;
        if (!near) {
          if (b.x < BR || b.x > L - BR) {
            b.x = Math.max(BR, Math.min(L - BR, b.x));
            if (Math.abs(b.vx) > 1) sfx('cushion', Math.abs(b.vx) / 22);
            b.vx = -b.vx * CUSHION;
          }
          if (b.y < BR || b.y > HT - BR) {
            b.y = Math.max(BR, Math.min(HT - BR, b.y));
            if (Math.abs(b.vy) > 1) sfx('cushion', Math.abs(b.vy) / 22);
            b.vy = -b.vy * CUSHION;
          }
        } else {
          b.x = Math.max(-BR, Math.min(L + BR, b.x));
          b.y = Math.max(-BR, Math.min(HT + BR, b.y));
        }
        if (b.vx || b.vy) moving = true;
      }
      for (let i = 0; i < balls.length; i += 1) {
        const a = balls[i]!;
        if (a.state !== 'table') continue;
        for (let j = i + 1; j < balls.length; j += 1) {
          const c = balls[j]!;
          if (c.state !== 'table') continue;
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist === 0 || dist >= BR * 2) continue;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = BR * 2 - dist;
          a.x -= (nx * overlap) / 2;
          a.y -= (ny * overlap) / 2;
          c.x += (nx * overlap) / 2;
          c.y += (ny * overlap) / 2;
          const rel = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
          if (rel <= 0) continue;
          if (rel > 0.4) sfx('clack', rel / 18);
          const imp = rel * 0.97;
          a.vx -= imp * nx;
          a.vy -= imp * ny;
          c.vx += imp * nx;
          c.vy += imp * ny;
          moving = true;
        }
      }
      return moving;
    };

    const settleSinks = (now: number) => {
      let busy = false;
      for (const b of balls) {
        if (b.state !== 'sinking' || !b.sink) continue;
        busy = true;
        if (now - b.sink.t0 >= 380) {
          if (b.kind === 'cue') respotCue(b);
          else {
            b.state = 'potted';
            b.sink = undefined;
          }
        }
      }
      return busy;
    };

    /** End of a shot: total up what went down, then hand the table back. */
    const endShot = () => {
      rolling = false;
      recording.push(snapshot());
      const pts = potsThisShot.reduce((n, k) => n + VALUE[k], 0);
      if (potsThisShot.length) {
        lastShot = recording;
        setCanReplay(true);
        unlock('first-pot');
        if (potsThisShot.includes('black')) unlock('black');
      }
      if (foulThisShot) unlock('scratch');
      recording = [];
      score = Math.max(0, score + pts - (foulThisShot ? 4 : 0));
      if (score > best) {
        best = score;
        try {
          localStorage.setItem('hall-snooker-best', String(best));
        } catch {
          /* ignore */
        }
      }
      const remaining = left();
      if (remaining === 0) {
        unlock('clearance');
        setStatus({ text: `Table cleared! ${score} points in ${shots} shots.`, tone: 'good' });
      } else if (foulThisShot) {
        setStatus({ text: 'Foul: the white went in (−4). It’s back in the D.', tone: 'bad' });
      } else if (potsThisShot.length) {
        const names = potsThisShot.map((k) => k).join(', ');
        setStatus({ text: `Potted ${names} (+${pts}). Take your next shot.`, tone: 'good' });
      } else {
        setStatus({ text: 'No pot. Line up the next one.', tone: 'info' });
      }
      potsThisShot = [];
      foulThisShot = false;
      publish();
    };

    const powerAt = (now: number) => {
      const t = ((now - chargeT0) % POWER_PERIOD) / POWER_PERIOD;
      return t < 0.5 ? t * 2 : 2 - t * 2;
    };

    const loop = (t: number) => {
      raf = 0;
      if (!visible) return;
      const k = last ? Math.min(3, (t - last) / 16.67) : 1;
      last = t;
      let moving = false;
      if (replay) {
        replay.i += 0.5 * k; // half speed
        draw(t);
        if (replay.i >= replay.frames.length - 1) {
          replay = null;
          setReplaying(false);
          draw(t);
          last = 0;
          return;
        }
        raf = requestAnimationFrame(loop);
        return;
      }
      if (rolling) recording.push(snapshot());
      if (rolling) {
        // Adaptive sub-steps: no ball moves more than a fifth of its radius per
        // step, so contacts are caught at the surface. With coarse steps a fast
        // white sank into the object ball before the hit registered, and the
        // object ball left along the wrong line, which ruined every cut.
        let vmax = 0;
        for (const b of balls)
          if (b.state === 'table') vmax = Math.max(vmax, Math.hypot(b.vx, b.vy));
        const n = Math.min(40, Math.max(1, Math.ceil((vmax * k) / (BR * 0.2))));
        for (let i = 0; i < n; i += 1) moving = step(k / n, t) || moving;
      }
      const sinking = settleSinks(t);
      if (charging) {
        curPower = powerAt(t);
        setPower(curPower);
      }
      draw(t);
      const flashing = flashes.length > 0;
      if (rolling && !moving && !sinking) endShot();
      if (moving || sinking || charging || flashing || rolling) raf = requestAnimationFrame(loop);
      else last = 0;
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };
    const redraw = () => {
      if (!raf) draw(performance.now());
    };

    // ── sizing ─────────────────────────────────────────────────────────────
    const resize = () => {
      const r = cloth.getBoundingClientRect();
      cssW = r.width;
      cssH = r.height;
      scale = cssW / L;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // One set of pockets only: the DOM holes are placed from these values so
      // each sits exactly on its physics pocket (cloth corner / cushion middle).
      table.style.setProperty('--u', `${scale}px`);
      table.style.setProperty('--pad-x', `${cloth.offsetLeft}px`);
      table.style.setProperty('--pad-y', `${cloth.offsetTop}px`);
      makeSprites();
      redraw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cloth);
    resize();

    // ── input ──────────────────────────────────────────────────────────────
    const toTable = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
    };
    const aimAt = (x: number, y: number) => {
      const c = cue();
      if (Math.hypot(x - c.x, y - c.y) < 2) return;
      aimAngle = Math.atan2(y - c.y, x - c.x);
      aimFromPointer = true;
      redraw();
    };
    const shoot = () => {
      const c = cue();
      const p = Math.max(0.04, curPower);
      const speed = 2 + p * (MAX_SPEED - 2);
      c.vx = Math.cos(aimAngle) * speed;
      c.vy = Math.sin(aimAngle) * speed;
      charging = false;
      setPower(0);
      rolling = true;
      shots += 1;
      recording = [snapshot()];
      setCanReplay(false);
      publish();
      setStatus({ text: 'Rolling…', tone: 'info' });
      wake();
    };
    const canAim = () => active && !rolling && !replay && cue().state === 'table' && left() > 0;

    const onMove = (e: PointerEvent) => {
      if (!canAim()) return;
      const p = toTable(e);
      aimAt(p.x, p.y);
    };
    const onDown = (e: PointerEvent) => {
      if (!canAim() || (e.target as Element).closest('button')) return;
      e.preventDefault();
      table.setPointerCapture(e.pointerId);
      const p = toTable(e);
      aimAt(p.x, p.y);
      charging = true;
      chargeT0 = performance.now();
      wake();
    };
    const onUp = () => {
      if (!charging) return;
      shoot();
    };
    const onCancel = () => {
      charging = false;
      setPower(0);
      redraw();
    };
    // The whole table listens (rails included), so you can aim from the wood
    // when the white is tight on a cushion.
    table.addEventListener('pointermove', onMove);
    table.addEventListener('pointerdown', onDown);
    table.addEventListener('pointerup', onUp);
    table.addEventListener('pointercancel', onCancel);

    const onKey = (e: KeyboardEvent) => {
      if (!canAim() && e.type === 'keydown' && e.key !== 'r' && e.key !== 'R') return;
      if (e.type === 'keydown') {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const step = (e.shiftKey ? 0.3 : 1.5) * (Math.PI / 180);
          aimAngle += e.key === 'ArrowLeft' ? -step : step;
          redraw();
        } else if ((e.key === ' ' || e.key === 'Enter') && !charging && !e.repeat) {
          e.preventDefault();
          charging = true;
          chargeT0 = performance.now();
          wake();
        } else if (e.key === 'r' || e.key === 'R') {
          restart();
        }
      } else if (e.type === 'keyup' && (e.key === ' ' || e.key === 'Enter') && charging) {
        e.preventDefault();
        shoot();
      }
    };
    canvas.addEventListener('keydown', onKey);
    canvas.addEventListener('keyup', onKey);

    const restart = () => {
      replay = null;
      lastShot = [];
      recording = [];
      setCanReplay(false);
      setReplaying(false);
      balls = rack();
      flashes = [];
      score = 0;
      shots = 0;
      rolling = false;
      charging = false;
      potsThisShot = [];
      foulThisShot = false;
      aimAngle = 0;
      aimFromPointer = false;
      setPower(0);
      publish();
      setStatus({
        text: active
          ? 'Fresh rack. Aim from the white and hold to power.'
          : 'Press Play, then aim from the white ball.',
        tone: 'info',
      });
      redraw();
    };
    // Aim at the pack to start (the reds are to the right of the white).
    aimAngle = Math.atan2(HT / 2 - CUE_START.y, SPOT.pink.x - CUE_START.x);

    api.current = {
      restart,
      replay: () => {
        if (!lastShot.length || rolling) return;
        replay = { frames: lastShot, i: 0 };
        setReplaying(true);
        wake();
      },
      focus: () => {
        active = true;
        canvas.focus({ preventScroll: true });
        if (!aimFromPointer) aimAngle = Math.atan2(HT / 2 - cue().y, SPOT.pink.x - cue().x);
        setStatus({
          text: 'Point to aim from the white · press and hold to power · release to shoot.',
          tone: 'info',
        });
        redraw();
      },
    };

    // Development-only test hook (stripped from production builds).
    if (import.meta.env.DEV) {
      (window as unknown as { __snooker?: unknown }).__snooker = {
        balls: () => balls.map((b) => ({ kind: b.kind, x: b.x, y: b.y, state: b.state })),
      };
    }

    const onRerack = () => restart();
    window.addEventListener('hall:rerack', onRerack);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible) {
        last = 0;
        wake();
      }
    });
    io.observe(canvas);
    publish();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      table.removeEventListener('pointermove', onMove);
      table.removeEventListener('pointerdown', onDown);
      table.removeEventListener('pointerup', onUp);
      table.removeEventListener('pointercancel', onCancel);
      canvas.removeEventListener('keydown', onKey);
      canvas.removeEventListener('keyup', onKey);
      window.removeEventListener('hall:rerack', onRerack);
    };
  }, []);

  const play = useCallback(() => {
    setPlaying(true);
    onPlayingChange?.(true);
    api.current?.focus();
  }, [onPlayingChange]);

  return (
    <div className="snooker">
      <div
        ref={tableRef}
        className={cn('snooker-table', playing && 'is-playing')}
        data-cursor-plain
      >
        {POCKETS.map((p, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="snooker-pocket"
            style={{ '--px': p.x, '--py': p.y, '--pr': p.r } as CSSProperties}
          />
        ))}
        <div ref={clothRef} className="snooker-cloth">
          <canvas
            ref={canvasRef}
            tabIndex={playing ? 0 : -1}
            aria-label="Snooker table. Left and right arrows aim, hold Space to power, release to shoot, R restarts."
            data-cursor-plain
            className={cn('snooker-canvas', playing && 'is-playing')}
          />
          {!playing && (
            <button type="button" onClick={play} className="snooker-play">
              <span className="snooker-play__ball" aria-hidden="true" />
              Play
            </button>
          )}
        </div>
      </div>

      <div className="snooker-bar">
        <button type="button" onClick={() => api.current?.restart()} className="snooker-restart">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Restart
        </button>
        <dl className="snooker-stats">
          <div>
            <dt>Score</dt>
            <dd>
              <FlipNumber value={stats.score} />
            </dd>
          </div>
          <div>
            <dt>Shots</dt>
            <dd>
              <FlipNumber value={stats.shots} />
            </dd>
          </div>
          <div>
            <dt>Balls left</dt>
            <dd>
              <FlipNumber value={stats.left} />
            </dd>
          </div>
          <div>
            <dt>Best</dt>
            <dd>
              <FlipNumber value={stats.best} />
            </dd>
          </div>
        </dl>
        {canReplay && (
          <button
            type="button"
            onClick={() => api.current?.replay()}
            disabled={replaying}
            className="snooker-restart snooker-replay"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5-12-7.5z" />
            </svg>
            {replaying ? 'Replaying…' : 'Replay shot'}
          </button>
        )}
        <div className="snooker-power" aria-hidden="true">
          <span style={{ transform: `scaleX(${power})` }} />
        </div>
        <p className={cn('snooker-status', `is-${status.tone}`)} aria-live="polite">
          {status.text}
        </p>
      </div>
    </div>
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
