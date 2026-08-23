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
const FILTERS: Filter[] = ['ALL', 'DEV', 'BACKEND', 'CLOUD', 'TOOLS'];

// Fixed physics height. Used for BOTH the container and the floor so the chips
// always rest on the true base of the box (measuring the container at init would
// read its pre-physics height and leave the floor floating above the bottom).
const PHYSICS_H = 440;
const countFor = (f: Filter) => (f === 'ALL' ? CHIPS.length : CHIPS.filter((c) => c.macro === f).length);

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

  const containerRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const matches = useMemo(
    () => CHIPS.map((c) => filter === 'ALL' || c.macro === filter),
    [filter]
  );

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
        Runner.run(runner, engine);
        Events.on(engine, 'afterUpdate', () => {
          for (const { body, el, w, h } of bodies) {
            el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
          }
        });

        setPhysicsOn(true);
        cleanup = () => {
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
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter skills">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={cn(
              'min-h-[40px] rounded-full border px-3 py-1 font-mono text-xs uppercase tracking-wide transition-colors',
              filter === f
                ? 'border-accent text-accent'
                : 'border-hairline text-secondary hover:border-hairline-strong hover:text-fg'
            )}
          >
            {f}
            <span className="ml-1.5 text-muted tnum">[{countFor(f)}]</span>
          </button>
        ))}
        {physicsOn && (
          <span className="ml-auto hidden items-center self-center font-mono text-[0.6875rem] uppercase tracking-wide text-muted sm:inline-flex">
            Drag · throw · double-click = shockwave
          </span>
        )}
      </div>

      <div
        ref={containerRef}
        className={cn(
          'relative overflow-hidden rounded-2xl border border-hairline bg-elevated/30',
          physicsOn ? 'h-[440px] touch-none' : 'min-h-[220px] p-5'
        )}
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
                  'select-none whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-sm transition-opacity',
                  chip.level === 'core'
                    ? 'border-accent/40 bg-[color-mix(in_srgb,var(--color-accent)_12%,transparent)] text-fg'
                    : 'border-hairline bg-surface text-secondary',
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
  );
}
