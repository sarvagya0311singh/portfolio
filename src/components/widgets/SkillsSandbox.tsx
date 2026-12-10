import { useEffect, useMemo, useRef, useState } from 'react';
import { skills } from '@/content/skills';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import type { SkillLevel } from '@/types/content';

type Macro = 'DEV' | 'BACKEND' | 'CLOUD' | 'TOOLS';

const GROUP_MACRO: Record<string, Macro> = {
  Languages: 'DEV',
  'Frontend & State': 'DEV',
  Concepts: 'DEV',
  'Backend & APIs': 'BACKEND',
  Databases: 'BACKEND',
  'Cloud & DevOps': 'CLOUD',
  Tools: 'TOOLS',
  Also: 'TOOLS',
};

interface Chip {
  name: string;
  level?: SkillLevel;
  macro: Macro;
}

const CHIPS: Chip[] = skills.flatMap((g) =>
  g.items.map((i) => ({ name: i.name, level: i.level, macro: GROUP_MACRO[g.name] ?? 'TOOLS' }))
);

type Filter = 'ALL' | Macro;
const POCKETS = [
  'left-0 top-0',
  'right-0 top-0',
  'left-0 bottom-0',
  'right-0 bottom-0',
  'left-1/2 top-0 -translate-x-1/2',
  'left-1/2 bottom-0 -translate-x-1/2',
];
const FILTERS: Filter[] = ['ALL', 'DEV', 'BACKEND', 'CLOUD', 'TOOLS'];

// Fixed physics height. Used for BOTH the container and the floor so the chips
// always rest on the true base of the box (measuring the container at init would
// read its pre-physics height and leave the floor floating above the bottom).
const PHYSICS_H = 440;
const countFor = (f: Filter) =>
  f === 'ALL' ? CHIPS.length : CHIPS.filter((c) => c.macro === f).length;

/**
 * An interactive physics playground for the tech stack: drag, throw, and
 * double-click for a shockwave. Physics run on matter.js (dynamically imported,
 * client + fine-pointer only). Reduced-motion, touch, SSR and any init failure
 * all fall back to the same readable static chip grid — the content is identical,
 * only the play is removed.
 */
export function SkillsSandbox() {
  const reduced = usePrefersReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [physicsOn, setPhysicsOn] = useState(false);
  const [pots, setPots] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const matches = useMemo(() => CHIPS.map((c) => filter === 'ALL' || c.macro === filter), [filter]);

  useEffect(() => {
    if (reduced || !finePointer) return;
    const container = containerRef.current;
    if (!container) return;

    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      try {
        const Matter = await import('matter-js');
        if (cancelled) return;
        const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Body, Events } = Matter;

        const rect = container.getBoundingClientRect();
        const W = rect.width;
        const H = PHYSICS_H; // the box's real height once physics is on
        const chips = chipRefs.current.filter(Boolean) as HTMLButtonElement[];
        if (W === 0 || chips.length === 0) return;

        const engine = Engine.create();
        engine.gravity.y = 1;
        const world = engine.world;

        const wallOpts = { isStatic: true, render: { visible: false } };
        const t = 200;
        Composite.add(world, [
          Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, wallOpts),
          Bodies.rectangle(-t / 2, H / 2, t, H * 3, wallOpts),
          Bodies.rectangle(W + t / 2, H / 2, t, H * 3, wallOpts),
          Bodies.rectangle(W / 2, -t / 2 - H, W + t * 2, t, wallOpts),
        ]);

        const bodies = chips.map((el, i) => {
          const w = el.offsetWidth;
          const h = el.offsetHeight;
          el.style.position = 'absolute';
          el.style.left = '0px';
          el.style.top = '0px';
          el.style.margin = '0';
          el.style.willChange = 'transform';
          const x = 40 + ((i * 137) % Math.max(1, W - 80));
          const y = -40 - ((i * 53) % 240);
          const body = Bodies.rectangle(x, y, w, h, {
            chamfer: { radius: h / 2 },
            restitution: 0.5,
            friction: 0.02,
            frictionAir: 0.02,
            density: 0.001,
          });
          return { body, el, w, h };
        });
        Composite.add(
          world,
          bodies.map((b) => b.body)
        );

        const mouse = Mouse.create(container);
        // Don't hijack the page's wheel/scroll.
        const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener };
        m.element.removeEventListener('wheel', m.mousewheel);
        const mc = MouseConstraint.create(engine, {
          mouse,
          constraint: { stiffness: 0.2, render: { visible: false } },
        });
        Composite.add(world, mc);

        // Double-click shockwave.
        const onDbl = (e: MouseEvent) => {
          const r = container.getBoundingClientRect();
          const cx = e.clientX - r.left;
          const cy = e.clientY - r.top;
          for (const { body } of bodies) {
            const dx = body.position.x - cx;
            const dy = body.position.y - cy;
            const dist = Math.max(30, Math.hypot(dx, dy));
            const f = 0.06 / dist;
            Body.applyForce(body, body.position, { x: dx * f, y: dy * f });
          }
        };
        container.addEventListener('dblclick', onDbl);

        const runner = Runner.create();

        // Pockets: the six real pockets drawn on the rail. A chip that reaches one
        // while moving with some pace is potted. It sinks into the pocket, the
        // score ticks, and it drops back in from the top, so no skill is ever lost.
        const pockets = [
          { x: 0, y: 0 },
          { x: W / 2, y: 0 },
          { x: W, y: 0 },
          { x: 0, y: H },
          { x: W / 2, y: H },
          { x: W, y: H },
        ];
        const POT_R = 34;
        const POT_MS = 260;
        const potting = new Map<
          number,
          { t0: number; fx: number; fy: number; px: number; py: number }
        >();

        const paint = () => {
          const now = performance.now();
          for (const { body, el, w, h } of bodies) {
            const pot = potting.get(body.id);
            if (pot) {
              const p = Math.min(1, (now - pot.t0) / POT_MS);
              const e = 1 - Math.pow(1 - p, 3);
              const x = pot.fx + (pot.px - pot.fx) * e;
              const y = pot.fy + (pot.py - pot.fy) * e;
              el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) scale(${1 - 0.75 * e})`;
              el.style.opacity = String(1 - e);
              if (p >= 1) {
                potting.delete(body.id);
                Body.setPosition(body, { x: w / 2 + Math.random() * Math.max(1, W - w), y: -60 });
                Body.setVelocity(body, { x: 0, y: 0 });
                Body.setAngularVelocity(body, 0);
                Body.setAngle(body, 0);
                Composite.add(world, body);
                el.style.opacity = '';
              }
              continue;
            }
            if (body.speed > 3) {
              for (const pk of pockets) {
                if (Math.hypot(body.position.x - pk.x, body.position.y - pk.y) < POT_R) {
                  potting.set(body.id, {
                    t0: now,
                    fx: body.position.x,
                    fy: body.position.y,
                    px: pk.x,
                    py: pk.y,
                  });
                  // Let go of it if it's being dragged, so the constraint never holds a removed body.
                  if (mc.body === body) {
                    mc.body = null as unknown as typeof mc.body;
                    mc.constraint.bodyB = null as unknown as typeof mc.constraint.bodyB;
                  }
                  Composite.remove(world, body);
                  setPots((n) => n + 1);
                  break;
                }
              }
              if (potting.has(body.id)) continue;
            }
            el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
          }
        };
        Events.on(engine, 'afterUpdate', paint);
        paint();

        // Hold the rack until the table is actually on screen, so the drop is
        // seen rather than spent off-screen; pause again when it scrolls away.
        let running = false;
        const io = new IntersectionObserver(
          (entries) => {
            const on = entries[0]?.isIntersecting ?? false;
            if (on && !running) {
              Runner.run(runner, engine);
              running = true;
            } else if (!on && running) {
              Runner.stop(runner);
              running = false;
            }
          },
          { threshold: 0.35 }
        );
        io.observe(container);

        setPhysicsOn(true);
        cleanup = () => {
          io.disconnect();
          container.removeEventListener('dblclick', onDbl);
          Runner.stop(runner);
          Events.off(engine, 'afterUpdate');
          Composite.clear(world, false);
          Engine.clear(engine);
        };
      } catch {
        // keep the static grid
      }
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [reduced, finePointer]);

  return (
    <div>
      {/* Filters */}
      <div
        className="mb-7 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter skills"
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold uppercase tracking-[0.08em] [transition:background-color_200ms_ease,border-color_200ms_ease,color_200ms_ease,transform_160ms_var(--ease-out-quart)] active:scale-[0.97]',
              filter === f
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-hairline-strong text-fg hover:border-fg'
            )}
          >
            {f}
            <span
              className={cn(
                'font-mono text-xs font-normal tnum',
                filter === f ? 'text-accent-fg/70' : 'text-muted'
              )}
            >
              {countFor(f)}
            </span>
          </button>
        ))}
        {physicsOn && (
          <span className="ml-auto hidden items-center gap-4 self-center text-sm text-secondary sm:inline-flex">
            Drag · throw · double-click = shockwave
            <span
              className="inline-flex items-baseline gap-2 rounded-md bg-[var(--hall-deep)] px-3 py-1.5 text-ivory ring-1 ring-[rgb(244_237_218_/_0.12)]"
              aria-hidden="true"
            >
              <span className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-[#c3cbbb]">
                Pots
              </span>
              <span
                key={pots}
                className="score-pop display text-xl leading-none text-[var(--ball-yellow)] tnum"
              >
                {pots}
              </span>
            </span>
          </span>
        )}
      </div>

      {/* The table: mahogany rail, six pockets, lit baize. Physics runs inside the cloth. */}
      <div className="skills-table relative rounded-[26px] p-3.5 md:p-4">
        {POCKETS.map((pos) => (
          <span key={pos} aria-hidden="true" className={cn('skills-pocket', pos)} />
        ))}
        <div
          ref={containerRef}
          className={cn(
            'ground-baize relative overflow-hidden rounded-[12px]',
            physicsOn ? 'h-[440px] touch-none' : 'min-h-[220px] p-5 md:p-7'
          )}
          style={{
            background:
              'radial-gradient(ellipse 80% 90% at 50% 30%, var(--baize-lit), var(--baize) 60%, var(--baize-deep))',
          }}
        >
          <ul className={cn('contents', !physicsOn && 'flex flex-wrap gap-2')}>
            {CHIPS.map((chip, i) => (
              <li key={chip.name} className={physicsOn ? 'contents' : undefined}>
                <button
                  type="button"
                  ref={(el) => {
                    chipRefs.current[i] = el;
                  }}
                  tabIndex={-1}
                  aria-hidden={!matches[i]}
                  className={cn(
                    'select-none whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.9375rem] font-semibold transition-opacity duration-300 ease-[var(--ease-out-quart)]',
                    chip.level === 'core'
                      ? 'bg-ivory text-[#0f1a14] shadow-[0_3px_6px_-2px_rgb(0_0_0_/_0.5)]'
                      : 'border border-[rgb(244_237_218_/_0.28)] bg-[var(--baize-deep)] text-ivory shadow-[0_3px_6px_-2px_rgb(0_0_0_/_0.45)]',
                    physicsOn && 'cursor-grab active:cursor-grabbing',
                    matches[i] ? 'opacity-100' : 'opacity-20'
                  )}
                >
                  {chip.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
