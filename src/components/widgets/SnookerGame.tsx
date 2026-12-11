import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { cn } from '@/lib/cn';
import { FlipNumber } from '@/components/primitives/FlipNumber';
import { play as sfx } from '@/lib/sound';
import { unlock } from '@/lib/achievements';
import { COLOURS, VALUE, judge, type Colour, type On, type ObjectBall } from '@/lib/snookerRules';

/**
 * A playable snooker table, with the real rules of a frame (see snookerRules).
 *
 * - Press "Play" to take the table (so the page never traps your scroll).
 * - Only the white is struck. Aim by pointing (mouse) or dragging (touch).
 *   Power: hold the mouse on the table (the cue swings back and forth), or pull
 *   the cue beside the table back and let go. Keyboard: ←/→ aim (Shift for
 *   fine), hold Space to power, release to shoot.
 * - The white starts "in hand": drag it anywhere in the D before you break.
 *   After an in-off it's back in hand.
 *
 * The whole table (wood, cloth, cushions, pockets, balls) is drawn on one
 * canvas from the same geometry the physics uses, so every pocket sits exactly
 * where balls drop and every cushion exactly where they bounce, at any size.
 * Physics run in table units: the cloth is 1000 × 500 (a 12 × 6 ft table). On
 * narrow screens the table is drawn upright, baulk end nearest you.
 */

const L = 1000;
const HT = 500;
const BR = 13; // ball radius
const RAIL = 40; // wood around the cloth
const UW = L + RAIL * 2;
const UH = HT + RAIL * 2;
const POCKET_R = 21; // every pocket the same size: about 1.6 balls across
const POCKET_SET = 4; // pocket centres sit this far behind the cushion line
const CORNER_JAW = 30; // cushions stop this far from a corner
const MIDDLE_JAW = 25; // half the middle pocket's mouth
const FRICTION = 0.98; // per 60fps frame
const CUSHION = 0.76;
const STOP = 0.06;
const MAX_SPEED = 30;
const POWER_PERIOD = 1500; // ms for the held power to swing 0 → 1 → 0

type Kind = 'cue' | ObjectBall;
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
type Pocket = { x: number; y: number };
type Seg = { ax: number; ay: number; bx: number; by: number };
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

// Standard spots on a horizontal table (baulk on the left).
const BAULK_X = L * 0.205;
const D_R = L * 0.083;
const SPOT: Record<Colour, { x: number; y: number }> = {
  yellow: { x: BAULK_X, y: HT / 2 + D_R },
  brown: { x: BAULK_X, y: HT / 2 },
  green: { x: BAULK_X, y: HT / 2 - D_R },
  blue: { x: L / 2, y: HT / 2 },
  pink: { x: L * 0.75, y: HT / 2 },
  black: { x: L * 0.909, y: HT / 2 },
};
const CUE_START = { x: BAULK_X - D_R * 0.55, y: HT / 2 + D_R * 0.35 };

// ── Table geometry: pockets, cushions, jaws ─────────────────────────────────
// All six pocket centres sit POCKET_SET behind the cushion lines, so the three
// on each long side are in one straight line and the corners line up with
// the ends. The cushions are raised strips of cloth CUSHION_W wide between the
// bed and the wood; at each pocket they end in an angled jaw that runs down
// into the hole, and the bed's cloth carries on between the jaws (the mouth).
const CUSHION_W = 14;
type Pt = { x: number; y: number };
const POCKETS: Pocket[] = [];
const CUSHIONS: Seg[] = []; // the straight cushion noses (the edge of the bed)
const JAWS: Seg[] = []; // the angled jaw faces leading into each pocket
const MOUTHS: Pt[][] = []; // bed cloth between the jaws of each pocket
const CUSHION_TOPS: { poly: Pt[]; nose: Seg; back: Seg }[] = []; // the raised strips
// Where each jaw face meets the back of the cushion (it carries on along the
// same line as the physics jaw, (jaw, 0) → (16, −10) at the corners and
// (m ± 25, 0) → (m ± 19, −8) in the middle, down to depth CUSHION_W).
const CORNER_BACK = CORNER_JAW - (CORNER_JAW - 16) * (CUSHION_W / 10);
const MIDDLE_BACK = MIDDLE_JAW - (MIDDLE_JAW - 19) * (CUSHION_W / 8);
for (const X of [0, L]) {
  for (const Y of [0, HT]) {
    const ix = X === 0 ? 1 : -1; // pointing into the table
    const iy = Y === 0 ? 1 : -1;
    POCKETS.push({ x: X - ix * POCKET_SET, y: Y - iy * POCKET_SET });
    const a = { x: X + ix * CORNER_JAW, y: Y };
    const a2 = { x: X + ix * CORNER_BACK, y: Y - iy * CUSHION_W };
    const b = { x: X, y: Y + iy * CORNER_JAW };
    const b2 = { x: X - ix * CUSHION_W, y: Y + iy * CORNER_BACK };
    JAWS.push({ ax: a.x, ay: a.y, bx: a2.x, by: a2.y }, { ax: b.x, ay: b.y, bx: b2.x, by: b2.y });
    MOUTHS.push([a, a2, b2, b]);
  }
}
for (const Y of [0, HT]) {
  const iy = Y === 0 ? 1 : -1;
  const m = L / 2;
  const by = Y - iy * CUSHION_W;
  POCKETS.push({ x: m, y: Y - iy * POCKET_SET });
  JAWS.push(
    { ax: m - MIDDLE_JAW, ay: Y, bx: m - MIDDLE_BACK, by },
    { ax: m + MIDDLE_JAW, ay: Y, bx: m + MIDDLE_BACK, by }
  );
  MOUTHS.push([
    { x: m - MIDDLE_JAW, y: Y },
    { x: m - MIDDLE_BACK, y: by },
    { x: m + MIDDLE_BACK, y: by },
    { x: m + MIDDLE_JAW, y: Y },
  ]);
  for (const [x0, x1, b0, b1] of [
    [CORNER_JAW, m - MIDDLE_JAW, CORNER_BACK, m - MIDDLE_BACK],
    [m + MIDDLE_JAW, L - CORNER_JAW, m + MIDDLE_BACK, L - CORNER_BACK],
  ] as const) {
    const nose = { ax: x0, ay: Y, bx: x1, by: Y };
    CUSHIONS.push(nose);
    CUSHION_TOPS.push({
      poly: [
        { x: x0, y: Y },
        { x: x1, y: Y },
        { x: b1, y: by },
        { x: b0, y: by },
      ],
      nose,
      back: { ax: b0, ay: by, bx: b1, by },
    });
  }
}
for (const X of [0, L]) {
  const bx = X - (X === 0 ? 1 : -1) * CUSHION_W;
  const nose = { ax: X, ay: CORNER_JAW, bx: X, by: HT - CORNER_JAW };
  CUSHIONS.push(nose);
  CUSHION_TOPS.push({
    poly: [
      { x: X, y: CORNER_JAW },
      { x: X, y: HT - CORNER_JAW },
      { x: bx, y: HT - CORNER_BACK },
      { x: bx, y: CORNER_BACK },
    ],
    nose,
    back: { ax: bx, ay: CORNER_BACK, bx, by: HT - CORNER_BACK },
  });
}
const WALLS = [...CUSHIONS, ...JAWS];

function rack(): Ball[] {
  let id = 0;
  const balls: Ball[] = [{ id: id++, kind: 'cue', ...CUE_START, vx: 0, vy: 0, state: 'table' }];
  COLOURS.forEach((k) =>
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

/** Can the white legally hit this ball first? */
function isOn(on: On, kind: Kind) {
  if (on.type === 'red') return kind === 'red';
  if (on.type === 'colour') return kind !== 'red' && kind !== 'cue';
  if (on.type === 'seq') return kind === on.next;
  return false;
}

type Stats = { score: number; brk: number; reds: number; best: number; on: On };
type Status = { text: string; tone: 'info' | 'good' | 'bad' };
type Api = {
  restart: () => void;
  focus: () => void;
  replay: () => void;
  pull: (p: number) => void;
  release: () => void;
  cancelPull: () => void;
};

const coarsePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export function SnookerGame({ onPlayingChange }: { onPlayingChange?: (on: boolean) => void }) {
  const tableRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const powerRef = useRef<HTMLDivElement>(null);
  const powerTrackRef = useRef<HTMLDivElement>(null);
  const powerValueRef = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [stats, setStats] = useState<Stats>({
    score: 0,
    brk: 0,
    reds: 15,
    best: 0,
    on: { type: 'red' },
  });
  const [status, setStatus] = useState<Status>({
    text: 'Press Play, then aim from the white ball.',
    tone: 'info',
  });
  const [ready, setReady] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const api = useRef<Api | null>(null);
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
    const table = tableRef.current;
    if (!canvas || !table) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bg = document.createElement('canvas'); // the static table, redrawn on resize
    const bgx = bg.getContext('2d');
    if (!bgx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let scale = 1; // css px per table unit
    let upright = false; // drawn portrait (baulk at the bottom)
    let cssW = 0;
    let cssH = 0;
    let balls = rack();
    let flashes: Flash[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;
    let score = 0;
    let brk = 0;
    let highBreak = 0;
    let best = 0;
    let on: On = { type: 'red' };
    let inHand = true; // break-off: the white can go anywhere in the D
    try {
      best = Number(localStorage.getItem('hall-snooker-best') || 0);
    } catch {
      /* ignore */
    }

    // Aim / power state
    let aimAngle = 0;
    let aimFromPointer = false;
    let charging = false; // holding on the table: power swings
    let pulling = false; // pulling the side cue: power follows the pull
    let chargeT0 = 0;
    let curPower = 0;
    let rolling = false;
    let active = false;
    let draggingCue = false;
    let touchAiming = false;
    // What happened during the current shot, for the referee.
    let potsThisShot: ObjectBall[] = [];
    let cuePotted = false;
    let firstHit: ObjectBall | null = null;
    // Shot replay: every frame of the current shot is recorded; a shot that
    // pots something can be replayed at half speed with trails.
    type Frame = { id: number; x: number; y: number; on: boolean }[];
    let recording: Frame[] = [];
    let lastShot: Frame[] = [];
    let replay: { frames: Frame[]; i: number } | null = null;
    const snapshot = (): Frame =>
      balls.map((b) => ({ id: b.id, x: b.x, y: b.y, on: b.state === 'table' }));

    const cue = () => balls.find((b) => b.kind === 'cue')!;
    const redsLeft = () => balls.filter((b) => b.kind === 'red' && b.state !== 'potted').length;
    const canAim = () =>
      active && !rolling && !replay && cue().state === 'table' && on.type !== 'over';
    const publish = () => {
      setStats({ score, brk, reds: redsLeft(), best, on });
      setReady(canAim());
    };

    // ── coordinates ────────────────────────────────────────────────────────
    /** Table units → css px on the canvas. */
    const toScreen = (x: number, y: number) =>
      upright
        ? { x: (y + RAIL) * scale, y: (L + RAIL - x) * scale }
        : { x: (x + RAIL) * scale, y: (y + RAIL) * scale };
    /** css px on the canvas → table units. */
    const fromScreen = (sx: number, sy: number) =>
      upright
        ? { x: L + RAIL - sy / scale, y: sx / scale - RAIL }
        : { x: sx / scale - RAIL, y: sy / scale - RAIL };
    /** Draw in table units from here on. */
    const tableSpace = (g: CanvasRenderingContext2D) => {
      const k = dpr * scale;
      if (upright) g.setTransform(0, -k, k, 0, k * RAIL, k * (L + RAIL));
      else g.setTransform(k, 0, 0, k, k * RAIL, k * RAIL);
    };
    const screenSpace = (g: CanvasRenderingContext2D) => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    /** n css px, in table units (for line widths drawn in table space). */
    const px = (n: number) => n / scale;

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
    const drawBall = (kind: Kind, x: number, y: number, size?: number) => {
      const sp = sprites.get(kind)!;
      const s = size ?? sp.width / dpr;
      const p = toScreen(x, y);
      ctx.drawImage(sp, p.x - s / 2, p.y - s / 2, s, s);
    };

    // ── the table itself (static: wood, cloth, cushions, pockets, lines) ──
    const paintTable = () => {
      bg.width = canvas.width;
      bg.height = canvas.height;
      const g = bgx;
      tableSpace(g);
      // Wood, lit from the lamp over the middle of the table.
      const wood = g.createRadialGradient(L / 2, HT / 2, 80, L / 2, HT / 2, L * 0.64);
      wood.addColorStop(0, '#7f4a2c');
      wood.addColorStop(0.6, '#55291a');
      wood.addColorStop(1, '#2c150c');
      roundRect(g, -RAIL, -RAIL, UW, UH, 26);
      g.fillStyle = wood;
      g.fill();
      g.lineWidth = px(1.5);
      g.strokeStyle = 'rgba(255,220,190,0.2)';
      roundRect(g, -RAIL + 1.5, -RAIL + 1.5, UW - 3, UH - 3, 24.5);
      g.stroke();
      // Leather pocket fascias round each hole, set into the wood.
      for (const p of POCKETS) {
        const rim = g.createRadialGradient(p.x, p.y, POCKET_R, p.x, p.y, POCKET_R + 7);
        rim.addColorStop(0, '#120804');
        rim.addColorStop(0.7, '#24130a');
        rim.addColorStop(1, '#3a2014');
        g.beginPath();
        g.arc(p.x, p.y, POCKET_R + 7, 0, Math.PI * 2);
        g.fillStyle = rim;
        g.fill();
        g.lineWidth = px(1);
        g.strokeStyle = 'rgba(255,220,190,0.16)';
        g.stroke();
      }
      const path = (pts: Pt[]) => {
        g.beginPath();
        pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
        g.closePath();
      };
      // The cushions: raised strips of cloth, lit on the top and falling into
      // shadow where they tuck under the wood.
      for (const c of CUSHION_TOPS) {
        const n = c.nose;
        const k = c.back;
        const grad = g.createLinearGradient(n.ax, n.ay, k.ax, k.ay);
        grad.addColorStop(0, '#166146');
        grad.addColorStop(0.5, '#11543b');
        grad.addColorStop(1, '#082f20');
        path(c.poly);
        g.fillStyle = grad;
        g.fill();
      }
      // The bed: the playing area plus the cloth running into each mouth.
      const cloth = g.createRadialGradient(L / 2, HT * 0.45, 20, L / 2, HT / 2, L * 0.62);
      cloth.addColorStop(0, '#237a55');
      cloth.addColorStop(0.35, '#1a6f4d');
      cloth.addColorStop(0.78, '#11533a');
      cloth.addColorStop(1, '#0b3d2a');
      g.fillStyle = cloth;
      g.fillRect(0, 0, L, HT);
      for (const mth of MOUTHS) {
        path(mth);
        g.fill();
      }
      // The shadow each cushion casts on the bed along its nose.
      for (const c of CUSHIONS) {
        const horizontal = c.ay === c.by;
        const inward = horizontal ? (c.ay === 0 ? 1 : -1) : c.ax === 0 ? 1 : -1;
        const band = 9;
        const gx0 = horizontal ? 0 : c.ax;
        const gy0 = horizontal ? c.ay : 0;
        const grad = g.createLinearGradient(
          gx0,
          gy0,
          gx0 + (horizontal ? 0 : inward * band),
          gy0 + (horizontal ? inward * band : 0)
        );
        grad.addColorStop(0, 'rgba(0,0,0,0.3)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grad;
        if (horizontal) g.fillRect(c.ax, inward > 0 ? c.ay : c.ay - band, c.bx - c.ax, band);
        else g.fillRect(inward > 0 ? c.ax : c.ax - band, c.ay, band, c.by - c.ay);
      }
      // Each pocket's mouth: the cloth and the jaw ends darken as they fall
      // away into the hole.
      g.save();
      g.beginPath();
      g.rect(-CUSHION_W, -CUSHION_W, L + CUSHION_W * 2, HT + CUSHION_W * 2);
      g.clip();
      for (const p of POCKETS) {
        const fall = g.createRadialGradient(p.x, p.y, POCKET_R - 2, p.x, p.y, POCKET_R + 17);
        fall.addColorStop(0, 'rgba(0,0,0,0.7)');
        fall.addColorStop(0.45, 'rgba(0,0,0,0.28)');
        fall.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = fall;
        g.beginPath();
        g.arc(p.x, p.y, POCKET_R + 17, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      g.lineCap = 'round';
      // Cushion noses and jaw faces catch the lamp: a fine light edge.
      g.lineWidth = px(1.2);
      g.strokeStyle = 'rgba(210,255,230,0.2)';
      for (const w of CUSHIONS) {
        g.beginPath();
        g.moveTo(w.ax, w.ay);
        g.lineTo(w.bx, w.by);
        g.stroke();
      }
      g.strokeStyle = 'rgba(210,255,230,0.13)';
      for (const w of JAWS) {
        g.beginPath();
        g.moveTo(w.ax, w.ay);
        g.lineTo(w.bx, w.by);
        g.stroke();
      }
      // Where the cushion tucks under the wood.
      g.lineWidth = 2.5;
      g.strokeStyle = 'rgba(0,0,0,0.55)';
      for (const c of CUSHION_TOPS) {
        g.beginPath();
        g.moveTo(c.back.ax, c.back.ay);
        g.lineTo(c.back.bx, c.back.by);
        g.stroke();
      }
      g.lineCap = 'butt';
      // The holes: deep at the centre, with the far wall of the drop just
      // catching some light.
      for (const p of POCKETS) {
        const cx = L / 2 - p.x;
        const cy = HT / 2 - p.y;
        const cl = Math.hypot(cx, cy) || 1;
        const ox = p.x + (cx / cl) * 3;
        const oy = p.y + (cy / cl) * 3;
        const hole = g.createRadialGradient(ox, oy, 1, p.x, p.y, POCKET_R);
        hole.addColorStop(0, '#000');
        hole.addColorStop(0.6, '#010000');
        hole.addColorStop(0.88, '#0b0604');
        hole.addColorStop(1, '#2a170d');
        g.beginPath();
        g.arc(p.x, p.y, POCKET_R, 0, Math.PI * 2);
        g.fillStyle = hole;
        g.fill();
        g.lineWidth = px(1);
        g.strokeStyle = 'rgba(0,0,0,0.85)';
        g.stroke();
      }
      // Chalk: baulk line, the D and the spots.
      g.strokeStyle = 'rgba(244,237,218,0.22)';
      g.lineWidth = px(1);
      g.beginPath();
      g.moveTo(BAULK_X, 0);
      g.lineTo(BAULK_X, HT);
      g.stroke();
      g.beginPath();
      g.arc(BAULK_X, HT / 2, D_R, Math.PI / 2, (Math.PI * 3) / 2);
      g.stroke();
      g.fillStyle = 'rgba(244,237,218,0.3)';
      for (const p of Object.values(SPOT)) {
        g.beginPath();
        g.arc(p.x, p.y, Math.max(px(1), 1.6), 0, Math.PI * 2);
        g.fill();
      }
    };

    // ── geometry helpers ───────────────────────────────────────────────────
    /** First thing the white would hit along the aim: a ball (with ghost) or a cushion. */
    const traceAim = () => {
      const c = cue();
      const dx = Math.cos(aimAngle);
      const dy = Math.sin(aimAngle);
      let bestT = Infinity;
      let hit: Ball | null = null;
      for (const b of balls) {
        if (b === c || b.state !== 'table') continue;
        const ox = c.x - b.x;
        const oy = c.y - b.y;
        const bq = ox * dx + oy * dy;
        const cq = ox * ox + oy * oy - 4 * BR * BR;
        const disc = bq * bq - cq;
        if (disc < 0) continue;
        const t = -bq - Math.sqrt(disc);
        if (t > 0 && t < bestT) {
          bestT = t;
          hit = b;
        }
      }
      const tx = dx > 0 ? (L - BR - c.x) / dx : dx < 0 ? (BR - c.x) / dx : Infinity;
      const ty = dy > 0 ? (HT - BR - c.y) / dy : dy < 0 ? (BR - c.y) / dy : Infinity;
      const tw = Math.min(tx, ty);
      if (!hit || tw < bestT)
        return { ball: null as Ball | null, gx: c.x + dx * tw, gy: c.y + dy * tw };
      return { ball: hit, gx: c.x + dx * bestT, gy: c.y + dy * bestT };
    };
    const isFree = (x: number, y: number, self?: Ball) =>
      balls.every(
        (o) => o === self || o.state !== 'table' || Math.hypot(o.x - x, o.y - y) >= BR * 2 + 0.5
      );

    // ── drawing ────────────────────────────────────────────────────────────
    const powerAt = (now: number) => {
      const t = ((now - chargeT0) % POWER_PERIOD) / POWER_PERIOD;
      return t < 0.5 ? t * 2 : 2 - t * 2;
    };

    const drawAim = (now: number) => {
      const c = cue();
      if (!canAim()) return;
      tableSpace(ctx);
      // In hand: light up the D so it's clear where the white can go.
      if (inHand) {
        ctx.save();
        ctx.fillStyle = 'rgba(243,193,58,0.08)';
        ctx.strokeStyle = 'rgba(243,193,58,0.6)';
        ctx.lineWidth = px(1.5);
        ctx.beginPath();
        ctx.arc(BAULK_X, HT / 2, D_R, Math.PI / 2, (Math.PI * 3) / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([px(3), px(3)]);
        ctx.beginPath();
        ctx.arc(c.x, c.y, BR + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const dx = Math.cos(aimAngle);
      const dy = Math.sin(aimAngle);
      const tr = traceAim();
      // Guide line, then the ghost ball: gold if the ball it meets is on,
      // red if hitting it first would be a foul.
      const legal = tr.ball ? isOn(on, tr.ball.kind) : null;
      const tone =
        legal === null
          ? 'rgba(244,237,218,0.7)'
          : legal
            ? 'rgba(243,193,58,0.95)'
            : 'rgba(255,110,110,0.95)';
      ctx.save();
      ctx.setLineDash([px(5), px(5)]);
      ctx.strokeStyle = 'rgba(244,237,218,0.55)';
      ctx.lineWidth = Math.max(px(1.2), 1.4);
      ctx.beginPath();
      ctx.moveTo(c.x + dx * BR, c.y + dy * BR);
      ctx.lineTo(tr.gx, tr.gy);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = tone;
      ctx.lineWidth = Math.max(px(1.4), 1.6);
      ctx.beginPath();
      ctx.arc(tr.gx, tr.gy, BR, 0, Math.PI * 2);
      ctx.stroke();
      if (tr.ball && legal) {
        const ox = tr.ball.x - tr.gx;
        const oy = tr.ball.y - tr.gy;
        const d = Math.hypot(ox, oy) || 1;
        ctx.strokeStyle = 'rgba(243,193,58,0.8)';
        ctx.lineWidth = Math.max(px(2), 2);
        ctx.beginPath();
        ctx.moveTo(tr.ball.x, tr.ball.y);
        ctx.lineTo(tr.ball.x + (ox / d) * 70, tr.ball.y + (oy / d) * 70);
        ctx.stroke();
      } else if (tr.ball) {
        // a small ✕ on the ghost: this contact is a foul
        const k = BR * 0.45;
        ctx.beginPath();
        ctx.moveTo(tr.gx - k, tr.gy - k);
        ctx.lineTo(tr.gx + k, tr.gy + k);
        ctx.moveTo(tr.gx + k, tr.gy - k);
        ctx.lineTo(tr.gx - k, tr.gy + k);
        ctx.stroke();
      }
      // The cue, drawn back from the white by the current power.
      const p = charging ? powerAt(now) : pulling ? curPower : 0;
      const gap = BR + 6 + p * 60;
      const len = 330;
      const sx = c.x - dx * gap;
      const sy = c.y - dy * gap;
      const ex = c.x - dx * (gap + len);
      const ey = c.y - dy * (gap + len);
      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, '#4f7fc4');
      grad.addColorStop(0.015, '#4f7fc4');
      grad.addColorStop(0.02, '#f4edda');
      grad.addColorStop(0.05, '#f4edda');
      grad.addColorStop(0.055, '#e2c595');
      grad.addColorStop(0.62, '#b07a45');
      grad.addColorStop(0.64, '#1b1b1b');
      grad.addColorStop(1, '#3b1e12');
      ctx.strokeStyle = grad;
      ctx.lineCap = 'round';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.lineCap = 'butt';
    };

    const kindOf = (id: number) => balls.find((x) => x.id === id)?.kind ?? 'red';
    const drawReplay = () => {
      if (!replay) return;
      const idx = Math.min(replay.frames.length - 1, Math.floor(replay.i));
      const frame = replay.frames[idx]!;
      tableSpace(ctx);
      for (const b of frame) {
        const kind = kindOf(b.id);
        const first = replay.frames[0]!.find((f) => f.id === b.id)!;
        if (Math.hypot(first.x - b.x, first.y - b.y) < 2) continue;
        ctx.strokeStyle = kind === 'cue' ? 'rgba(244,237,218,0.55)' : `${COLOR[kind]}aa`;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        let started = false;
        for (let j = 0; j <= idx; j += 2) {
          const p = replay.frames[j]!.find((f) => f.id === b.id)!;
          if (!started) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
          started = true;
          if (!p.on) break;
        }
        ctx.stroke();
      }
      screenSpace(ctx);
      for (const b of frame) if (b.on) drawBall(kindOf(b.id), b.x, b.y);
      ctx.font = `800 ${Math.round(Math.max(14, BR * scale * 1.6))}px 'Big Shoulders', 'Arial Narrow', sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(243,193,58,0.95)';
      ctx.fillText('REPLAY · ½ SPEED', RAIL * scale + 12, RAIL * scale + 10);
    };

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bg, 0, 0);
      if (replay) {
        drawReplay();
        return;
      }
      screenSpace(ctx);
      for (const b of balls) {
        if (b.state === 'potted') continue;
        if (b.state === 'sinking' && b.sink) {
          const sp = sprites.get(b.kind)!;
          const p = Math.min(1, (now - b.sink.t0) / 380);
          const e = p * p;
          const x = b.sink.fx + (b.sink.px - b.sink.fx) * Math.min(1, p * 1.8);
          const y = b.sink.fy + (b.sink.py - b.sink.fy) * Math.min(1, p * 1.8);
          ctx.globalAlpha = 1 - e;
          drawBall(b.kind, x, y, (sp.width / dpr) * (1 - 0.6 * e));
          ctx.globalAlpha = 1;
          continue;
        }
        drawBall(b.kind, b.x, b.y);
      }
      drawAim(now);
      // Flashes: a ring at the pocket and the points, floating toward the middle.
      screenSpace(ctx);
      flashes = flashes.filter((f) => now - f.t0 < 1000);
      const mid = toScreen(L / 2, HT / 2);
      for (const f of flashes) {
        const at = toScreen(f.x, f.y);
        const p = (now - f.t0) / 600;
        if (p < 1) {
          ctx.strokeStyle = f.good
            ? `rgba(243,193,58,${0.9 * (1 - p)})`
            : `rgba(255,123,123,${0.9 * (1 - p)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(at.x, at.y, POCKET_R * scale * (1 + 0.8 * p), 0, Math.PI * 2);
          ctx.stroke();
        }
        const q = (now - f.t0) / 1000;
        const dist = (40 + (1 - Math.pow(1 - q, 3)) * 50) * scale;
        const vx = mid.x - at.x;
        const vy = mid.y - at.y;
        const vl = Math.hypot(vx, vy) || 1;
        ctx.globalAlpha = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85;
        ctx.font = `800 ${Math.round(Math.max(16, BR * scale * 2))}px 'Big Shoulders', 'Arial Narrow', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = f.good ? '#f3c13a' : '#ff9b9b';
        ctx.fillText(f.text, at.x + (vx / vl) * dist, at.y + (vy / vl) * dist);
        ctx.globalAlpha = 1;
      }
    };

    // ── physics ────────────────────────────────────────────────────────────
    const pocketBall = (b: Ball, p: Pocket, now: number) => {
      b.state = 'sinking';
      b.sink = { t0: now, fx: b.x, fy: b.y, px: p.x, py: p.y };
      b.vx = 0;
      b.vy = 0;
      if (b.kind === 'cue') {
        cuePotted = true;
        sfx('foul');
        flashes.push({ x: p.x, y: p.y, t0: now, text: 'In-off', good: false });
        return;
      }
      potsThisShot.push(b.kind);
      sfx('pot');
      // A first read for the flash; the referee decides at the end of the shot.
      const legal =
        on.type === 'red'
          ? b.kind === 'red'
          : on.type === 'colour'
            ? b.kind === firstHit
            : on.type === 'seq' && b.kind === on.next;
      flashes.push({
        x: p.x,
        y: p.y,
        t0: now,
        text: legal ? `+${VALUE[b.kind]}` : 'Foul',
        good: legal,
      });
    };

    /** Bounce a ball off a cushion or jaw (a segment with rounded ends). */
    const collideWall = (b: Ball, w: Seg) => {
      const ex = w.bx - w.ax;
      const ey = w.by - w.ay;
      const len2 = ex * ex + ey * ey;
      let t = ((b.x - w.ax) * ex + (b.y - w.ay) * ey) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = w.ax + ex * t;
      const qy = w.ay + ey * t;
      const dx = b.x - qx;
      const dy = b.y - qy;
      const d = Math.hypot(dx, dy);
      if (d >= BR || d === 0) return;
      const nx = dx / d;
      const ny = dy / d;
      b.x = qx + nx * BR;
      b.y = qy + ny * BR;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        if (vn < -1) sfx('cushion', -vn / 22);
        b.vx -= (1 + CUSHION) * vn * nx;
        b.vy -= (1 + CUSHION) * vn * ny;
      }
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
        // A ball whose centre is over a hole drops. The cushions only have
        // gaps at the pocket mouths, so a centre past the cushion line can
        // only be in a mouth: it drops into the nearest pocket.
        let target: Pocket | null = null;
        let nearest = Infinity;
        for (const p of POCKETS) {
          const d = Math.hypot(b.x - p.x, b.y - p.y);
          if (d < nearest) {
            nearest = d;
            target = p;
          }
        }
        const past = b.x < 0 || b.x > L || b.y < 0 || b.y > HT;
        if (target && (nearest < POCKET_R || past)) {
          pocketBall(b, target, now);
          continue;
        }
        for (const w of WALLS) collideWall(b, w);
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
          if (!firstHit && rolling) {
            if (a.kind === 'cue') firstHit = c.kind as ObjectBall;
            else if (c.kind === 'cue') firstHit = a.kind as ObjectBall;
          }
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
          b.state = 'potted';
          b.sink = undefined;
        }
      }
      return busy;
    };

    /** Put a colour back: its own spot, else the highest free spot, else as
     *  near its own spot as possible toward the top cushion. */
    const SPOT_ORDER: Colour[] = ['black', 'pink', 'blue', 'brown', 'green', 'yellow'];
    const respot = (b: Ball) => {
      const own = SPOT[b.kind as Colour];
      let at: { x: number; y: number } | undefined = isFree(own.x, own.y, b) ? own : undefined;
      if (!at) at = SPOT_ORDER.map((k) => SPOT[k]).find((p) => isFree(p.x, p.y, b));
      if (!at) {
        for (let x = own.x; x < L - BR && !at; x += 1)
          if (isFree(x, own.y, b)) at = { x, y: own.y };
        for (let x = own.x; x > BR && !at; x -= 1) if (isFree(x, own.y, b)) at = { x, y: own.y };
      }
      Object.assign(b, { ...(at ?? own), vx: 0, vy: 0, state: 'table', sink: undefined });
    };
    /** White back in the D (in hand), clear of other balls. */
    const placeInD = (b: Ball) => {
      const x = CUE_START.x;
      let y = CUE_START.y;
      for (let i = 0; i < 24 && !isFree(x, y, b); i += 1)
        y = CUE_START.y + (i % 2 ? -1 : 1) * Math.ceil((i + 1) / 2) * BR * 2.2;
      Object.assign(b, { x, y, vx: 0, vy: 0, state: 'table', sink: undefined });
    };
    /** Move the white (in hand) toward a point, kept inside the D. */
    const moveInHand = (tx: number, ty: number) => {
      let x = Math.min(tx, BAULK_X);
      let y = ty;
      const d = Math.hypot(x - BAULK_X, y - HT / 2);
      if (d > D_R) {
        x = BAULK_X + ((x - BAULK_X) / d) * D_R;
        y = HT / 2 + ((y - HT / 2) / d) * D_R;
      }
      const c = cue();
      if (isFree(x, y, c)) {
        c.x = x;
        c.y = y;
      }
    };

    /** End of a shot: the referee's call, respots, then the table is yours. */
    const endShot = () => {
      rolling = false;
      recording.push(snapshot());
      const coloursOnTable = COLOURS.filter(
        (k) => balls.find((b) => b.kind === k)!.state !== 'potted'
      );
      const v = judge(
        on,
        { firstHit, potted: potsThisShot, cuePotted },
        redsLeft(),
        coloursOnTable
      );
      [...v.respot]
        .sort((a, b) => VALUE[b] - VALUE[a])
        .forEach((k) => respot(balls.find((b) => b.kind === k)!));
      if (cuePotted) {
        placeInD(cue());
        inHand = true;
      }
      if (potsThisShot.length) {
        lastShot = recording;
        setCanReplay(true);
        unlock('first-pot');
        if (potsThisShot.includes('black')) unlock('black');
      }
      if (cuePotted) unlock('scratch');
      recording = [];

      score = Math.max(0, score + v.points - v.penalty);
      brk = v.points > 0 ? brk + v.points : 0;
      highBreak = Math.max(highBreak, brk);
      on = v.next;
      if (score > best) {
        best = score;
        try {
          localStorage.setItem('hall-snooker-best', String(best));
        } catch {
          /* ignore */
        }
      }
      if (on.type === 'over') {
        unlock('clearance');
        setStatus({
          text: `Frame over! ${score} points, highest break ${highBreak}. Restart for a new rack.`,
          tone: 'good',
        });
      } else {
        const breakNote = v.points > 0 && brk > v.points ? ` Break: ${brk}.` : '';
        setStatus({
          text: v.text + breakNote,
          tone: v.foul ? 'bad' : v.points > 0 ? 'good' : 'info',
        });
      }
      potsThisShot = [];
      cuePotted = false;
      firstHit = null;
      publish();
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
          setReady(canAim());
          draw(t);
          last = 0;
          return;
        }
        raf = requestAnimationFrame(loop);
        return;
      }
      if (rolling) {
        recording.push(snapshot());
        // Adaptive sub-steps: no ball moves more than a fifth of its radius per
        // step, so contacts (and cushion jaws) are caught at the surface.
        let vmax = 0;
        for (const b of balls)
          if (b.state === 'table') vmax = Math.max(vmax, Math.hypot(b.vx, b.vy));
        const n = Math.min(40, Math.max(1, Math.ceil((vmax * k) / (BR * 0.2))));
        for (let i = 0; i < n; i += 1) moving = step(k / n, t) || moving;
      }
      const sinking = settleSinks(t);
      if (charging) {
        curPower = powerAt(t);
        showPower(curPower);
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

    /** The power cue beside the table follows the power (no React render). */
    const showPower = (p: number) => {
      const el = powerRef.current;
      if (!el) return;
      el.style.setProperty('--p', p.toFixed(3));
      el.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      el.classList.toggle('is-live', p > 0.001);
      if (powerValueRef.current) powerValueRef.current.textContent = `${Math.round(p * 100)}%`;
    };

    // ── sizing ─────────────────────────────────────────────────────────────
    const resize = () => {
      // Layout size, not getBoundingClientRect: the hero's opening animates the
      // table with a transform, and a scaled measurement would shrink the drawing.
      const w = table.clientWidth;
      const h = table.clientHeight;
      if (!w || !h) return;
      cssW = w;
      cssH = h;
      upright = cssH > cssW;
      setPortrait(upright);
      scale = upright ? cssW / UH : cssW / UW;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      table.style.setProperty('--u', `${scale}px`);
      makeSprites();
      paintTable();
      redraw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(table);
    resize();

    // ── input ──────────────────────────────────────────────────────────────
    const toTable = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const k = cssW / (r.width || cssW); // in case the table is ever transformed
      return fromScreen((e.clientX - r.left) * k, (e.clientY - r.top) * k);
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
      pulling = false;
      curPower = 0;
      showPower(0);
      inHand = false;
      rolling = true;
      firstHit = null;
      potsThisShot = [];
      cuePotted = false;
      recording = [snapshot()];
      setCanReplay(false);
      setReady(false);
      setStatus({ text: 'Rolling…', tone: 'info' });
      wake();
    };
    const nearCue = (x: number, y: number, touch: boolean) =>
      Math.hypot(x - cue().x, y - cue().y) < BR * (touch ? 3.4 : 2.2);

    const onMove = (e: PointerEvent) => {
      if (!canAim()) return;
      const p = toTable(e);
      if (draggingCue) {
        moveInHand(p.x, p.y);
        redraw();
        return;
      }
      if (e.pointerType === 'mouse' || touchAiming) aimAt(p.x, p.y);
    };
    const onDown = (e: PointerEvent) => {
      if (!canAim() || (e.target as Element).closest('button')) return;
      e.preventDefault();
      table.setPointerCapture(e.pointerId);
      const touch = e.pointerType !== 'mouse';
      const p = toTable(e);
      if (inHand && nearCue(p.x, p.y, touch)) {
        draggingCue = true;
        return;
      }
      aimAt(p.x, p.y);
      if (touch) {
        // On touch the table only aims; power comes from the cue beside it.
        touchAiming = true;
        return;
      }
      charging = true;
      chargeT0 = performance.now();
      wake();
    };
    const onUp = () => {
      if (draggingCue) {
        draggingCue = false;
        redraw();
        return;
      }
      touchAiming = false;
      if (charging) shoot();
    };
    const onCancel = () => {
      draggingCue = false;
      touchAiming = false;
      charging = false;
      showPower(0);
      redraw();
    };
    // The whole table listens (rails included), so you can aim from the wood
    // when the white is tight on a cushion.
    table.addEventListener('pointermove', onMove);
    table.addEventListener('pointerdown', onDown);
    table.addEventListener('pointerup', onUp);
    table.addEventListener('pointercancel', onCancel);

    const onKey = (e: KeyboardEvent) => {
      if (e.type === 'keydown' && (e.key === 'r' || e.key === 'R')) {
        restart();
        return;
      }
      if (!canAim()) return;
      if (e.type === 'keydown') {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const turn = (e.shiftKey ? 0.3 : 1.5) * (Math.PI / 180);
          aimAngle += e.key === 'ArrowLeft' ? -turn : turn;
          redraw();
        } else if ((e.key === ' ' || e.key === 'Enter') && !charging && !e.repeat) {
          e.preventDefault();
          charging = true;
          chargeT0 = performance.now();
          wake();
        }
      } else if (e.type === 'keyup' && (e.key === ' ' || e.key === 'Enter') && charging) {
        e.preventDefault();
        shoot();
      }
    };
    canvas.addEventListener('keydown', onKey);
    canvas.addEventListener('keyup', onKey);

    const aimAtPack = () => {
      const c = cue();
      aimAngle = Math.atan2(HT / 2 - c.y, SPOT.pink.x - c.x);
    };
    const playHint = () =>
      coarsePointer()
        ? 'Break off: drag the white anywhere in the D, drag on the table to aim, then pull the cue back and let go.'
        : 'Break off: drag the white anywhere in the D, point to aim, then hold the mouse (or pull the cue) and release.';

    const restart = () => {
      replay = null;
      lastShot = [];
      recording = [];
      setCanReplay(false);
      setReplaying(false);
      balls = rack();
      flashes = [];
      score = 0;
      brk = 0;
      highBreak = 0;
      on = { type: 'red' };
      inHand = true;
      rolling = false;
      charging = false;
      pulling = false;
      curPower = 0;
      potsThisShot = [];
      cuePotted = false;
      firstHit = null;
      aimFromPointer = false;
      aimAtPack();
      showPower(0);
      publish();
      setStatus({
        text: active ? `Fresh rack. ${playHint()}` : 'Press Play, then aim from the white ball.',
        tone: 'info',
      });
      redraw();
    };
    aimAtPack();

    api.current = {
      restart,
      replay: () => {
        if (!lastShot.length || rolling) return;
        replay = { frames: lastShot, i: 0 };
        setReplaying(true);
        setReady(false);
        wake();
      },
      focus: () => {
        active = true;
        canvas.focus({ preventScroll: true });
        if (!aimFromPointer) aimAtPack();
        setStatus({ text: playHint(), tone: 'info' });
        publish();
        redraw();
      },
      pull: (p) => {
        if (!canAim()) return;
        charging = false;
        pulling = true;
        curPower = Math.max(0, Math.min(1, p));
        showPower(curPower);
        redraw();
      },
      release: () => {
        if (!pulling) return;
        if (curPower > 0.03) shoot();
        else {
          pulling = false;
          curPower = 0;
          showPower(0);
          redraw();
        }
      },
      cancelPull: () => {
        pulling = false;
        curPower = 0;
        showPower(0);
        redraw();
      },
    };

    // Development-only test hooks (stripped from production builds).
    if (import.meta.env.DEV) {
      (window as unknown as { __snooker?: unknown }).__snooker = {
        balls: () => balls.map((b) => ({ kind: b.kind, x: b.x, y: b.y, state: b.state })),
        state: () => ({ on, score, brk, inHand, rolling, upright, scale }),
        place: (kind: Kind, x: number, y: number, nth = 0) => {
          const b = balls.filter((o) => o.kind === kind)[nth];
          if (b) Object.assign(b, { x, y, vx: 0, vy: 0, state: 'table' });
          redraw();
        },
        remove: (kind: Kind, count = 1) => {
          balls
            .filter((o) => o.kind === kind && o.state === 'table')
            .slice(0, count)
            .forEach((b) => (b.state = 'potted'));
          publish();
          redraw();
        },
        setOn: (o: On) => {
          on = o;
          publish();
          redraw();
        },
        shoot: (angle: number, power: number) => {
          active = true;
          aimAngle = angle;
          curPower = power;
          shoot();
        },
        toScreen,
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

  // ── the power cue beside the table ────────────────────────────────────────
  // Press on it and pull back (down beside a landscape table, left under an
  // upright one): the cue slides away from the white and the gauge fills.
  // Let go to shoot; push it back home to cancel.
  const pull = useRef<{ start: number; travel: number; p: number } | null>(null);
  const onPowerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!ready || !powerTrackRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = powerTrackRef.current.getBoundingClientRect();
    pull.current = {
      start: portrait ? e.clientX : e.clientY,
      travel: Math.max(60, (portrait ? r.width : r.height) - 64),
      p: 0,
    };
    api.current?.pull(0);
  };
  const onPowerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = pull.current;
    if (!s) return;
    const d = portrait ? s.start - e.clientX : e.clientY - s.start;
    s.p = Math.max(0, Math.min(1, d / s.travel));
    api.current?.pull(s.p);
  };
  const onPowerUp = () => {
    if (!pull.current) return;
    pull.current = null;
    api.current?.release();
  };
  const onPowerCancel = () => {
    pull.current = null;
    api.current?.cancelPull();
  };
  const keyPower = useRef(0);
  const onPowerKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!ready) return;
    const up = e.key === 'ArrowUp' || e.key === 'ArrowRight';
    const down = e.key === 'ArrowDown' || e.key === 'ArrowLeft';
    if (up || down) {
      e.preventDefault();
      keyPower.current = Math.max(0, Math.min(1, keyPower.current + (up ? 0.05 : -0.05)));
      api.current?.pull(keyPower.current);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      api.current?.release();
      keyPower.current = 0;
    } else if (e.key === 'Escape') {
      keyPower.current = 0;
      api.current?.cancelPull();
    }
  };

  const onText =
    stats.on.type === 'over'
      ? 'Frame over'
      : stats.on.type === 'red'
        ? 'Red'
        : stats.on.type === 'colour'
          ? 'Any colour'
          : stats.on.next.charAt(0).toUpperCase() + stats.on.next.slice(1);
  const onDot: CSSProperties =
    stats.on.type === 'red'
      ? { background: COLOR.red }
      : stats.on.type === 'seq'
        ? { background: COLOR[stats.on.next] }
        : stats.on.type === 'colour'
          ? {
              background: `conic-gradient(${COLOURS.map((c) => COLOR[c]).join(', ')}, ${COLOR.yellow})`,
            }
          : { background: 'transparent', boxShadow: 'inset 0 0 0 2px currentColor' };

  return (
    <div className="snooker">
      <div className="snooker-rig">
        <div
          ref={tableRef}
          className={cn('snooker-table', playing && 'is-playing')}
          data-cursor-plain
        >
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

        <div
          ref={powerRef}
          role="slider"
          tabIndex={playing ? 0 : -1}
          aria-label="Shot power: pull the cue back, let go to shoot"
          aria-orientation={portrait ? 'horizontal' : 'vertical'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-disabled={!ready}
          className={cn('snooker-power', portrait && 'is-across')}
          style={{ '--p': 0 } as CSSProperties}
          onPointerDown={onPowerDown}
          onPointerMove={onPowerMove}
          onPointerUp={onPowerUp}
          onPointerCancel={onPowerCancel}
          onKeyDown={onPowerKey}
          data-cursor-plain
        >
          <span className="snooker-power__label">Power</span>
          <div ref={powerTrackRef} className="snooker-power__track">
            <span className="snooker-power__ticks" aria-hidden="true" />
            <span className="snooker-power__fill" aria-hidden="true" />
            <span className="snooker-power__ball" aria-hidden="true" />
            <span className="snooker-power__cue" aria-hidden="true" />
          </div>
          <span className="snooker-power__readout">
            <span ref={powerValueRef} className="snooker-power__value">
              0%
            </span>
            <span className="snooker-power__hint">{portrait ? '← pull' : 'pull ↓'}</span>
          </span>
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
        <p className="snooker-on" aria-live="polite">
          <span className="snooker-on__dot" style={onDot} aria-hidden="true" />
          <span className="snooker-on__label">On</span>
          <span className="sr-only">: </span>
          {onText}
        </p>
        <dl className="snooker-stats">
          <div>
            <dt>Score</dt>
            <dd>
              <FlipNumber value={stats.score} />
            </dd>
          </div>
          <div>
            <dt>Break</dt>
            <dd>
              <FlipNumber value={stats.brk} />
            </dd>
          </div>
          <div>
            <dt>Reds</dt>
            <dd>
              <FlipNumber value={stats.reds} />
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
        <p className={cn('snooker-status', `is-${status.tone}`)} aria-live="polite">
          {status.text}
        </p>
      </div>
    </div>
  );
}

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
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
