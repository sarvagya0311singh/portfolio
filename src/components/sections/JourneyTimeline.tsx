import { useEffect, useRef } from 'react';
import { journey, type JourneyEntry, type JourneyKind } from '@/content/journey';
import { Reveal, RevealItem } from '@/components/primitives/Reveal';
import { formatDuration, formatMonthYear } from '@/lib/format';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/cn';

const KIND: Record<JourneyKind, { prefix: string; text: string }> = {
  EDU: { prefix: 'EDU://', text: 'text-info' },
  WORK: { prefix: 'WORK://', text: 'text-accent' },
  CERT: { prefix: 'CERT://', text: 'text-warn' },
};

const total = journey.length;

/**
 * The Journey timeline: a centre partition line whose gradient fill (dark-blue →
 * light-blue → green, green-dominant) grows top→down with scroll. Diamond nodes
 * sit on the line with a connector to each card; as the fill passes a node, that
 * node, its connector and its card light up. One rAF-throttled scroll pass drives
 * the fill height and every node/card active state. Reduced-motion → full static
 * line with everything active.
 */
export function JourneyTimeline() {
  const reduced = usePrefersReducedMotion();
  const lineRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const nodeRefs = useRef<(HTMLElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const line = lineRef.current;
    const fill = fillRef.current;
    if (!line || !fill) return;

    if (reduced) {
      fill.style.height = '100%';
      nodeRefs.current.forEach((n) => n?.classList.add('is-active'));
      cardRefs.current.forEach((c) => c?.classList.add('is-active'));
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = line.getBoundingClientRect();
      const reference = window.innerHeight * 0.55;
      const px = Math.max(0, Math.min(r.height, reference - r.top));
      fill.style.height = `${px}px`;
      nodeRefs.current.forEach((node, i) => {
        if (!node) return;
        const nr = node.getBoundingClientRect();
        const nodeCenter = nr.top + nr.height / 2 - r.top;
        const active = px >= nodeCenter;
        node.classList.toggle('is-active', active);
        cardRefs.current[i]?.classList.toggle('is-active', active);
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <Reveal stagger>
      <ol className="relative mx-auto max-w-4xl">
        {/* Partition: faint track + scroll-driven gradient fill. */}
        <span
          ref={lineRef}
          aria-hidden="true"
          className="absolute bottom-3 left-2 top-3 w-[2px] lg:left-1/2 lg:-translate-x-1/2"
        >
          <span className="absolute inset-0 rounded-full bg-hairline-strong" />
          <span
            ref={fillRef}
            className="absolute inset-x-0 top-0 rounded-full"
            style={{
              height: '0px',
              backgroundImage:
                'linear-gradient(to bottom, #1e3a8a 0%, #38bdf8 14%, var(--color-accent) 40%)',
            }}
          />
        </span>

        {journey.map((entry, i) => (
          <RevealItem as="li" key={`${entry.org}-${entry.start}`}>
            <Entry
              entry={entry}
              n={i + 1}
              setNode={(el) => {
                nodeRefs.current[i] = el;
              }}
              setCard={(el) => {
                cardRefs.current[i] = el;
              }}
            />
          </RevealItem>
        ))}
      </ol>
    </Reveal>
  );
}

interface EntryProps {
  entry: JourneyEntry;
  n: number;
  setNode: (el: HTMLElement | null) => void;
  setCard: (el: HTMLElement | null) => void;
}

function Entry({ entry, n, setNode, setCard }: EntryProps) {
  const meta = KIND[entry.kind];
  const onLeft = entry.kind === 'EDU'; // education left, work/cert right
  const ongoing = entry.end === 'present';
  const range = `${formatMonthYear(entry.start)} — ${formatMonthYear(entry.end)}`;
  const duration = formatDuration(entry.start, entry.end);

  const card = (
    <div
      ref={setCard}
      className="journey-card relative w-full overflow-hidden rounded-2xl border border-hairline bg-surface/60 p-5 shadow-[var(--shadow)]"
    >
      <div className="flex items-center justify-between gap-3">
        <span className={cn('font-mono text-xs uppercase tracking-[0.14em]', meta.text)}>
          {meta.prefix}
        </span>
        <span className="font-mono text-[0.6875rem] text-muted tnum">
          {String(n).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
      <h3 className="mt-3 text-h3 font-semibold text-fg">{entry.title}</h3>
      <p className="mt-1 text-secondary">
        {entry.org}
        {entry.location && <span className="text-muted"> · {entry.location}</span>}
      </p>
      <p className="mt-2 font-mono text-xs text-muted tnum">
        {range} <span className="text-hairline-strong">·</span> {duration}
        {ongoing && <span className="ml-2 uppercase text-accent">Current</span>}
      </p>
      {entry.detail && <p className="mt-3 text-sm leading-relaxed text-muted">{entry.detail}</p>}
    </div>
  );

  return (
    <div className="relative pb-8 pl-10 last:pb-0 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-16 lg:pl-0">
      {/* Diamond node on the line, with a connector toward its card. */}
      <span
        ref={setNode}
        aria-hidden="true"
        className={cn(
          'journey-node absolute left-0 top-2 z-10 lg:left-1/2 lg:-translate-x-1/2',
          ongoing && 'is-current'
        )}
      >
        <span className="jn-diamond block h-3.5 w-3.5 rotate-45 rounded-[2px] border-2" />
        {/* connector: to the right on mobile; on the card's side at lg */}
        <span
          className={cn(
            'jn-connector absolute top-1/2 h-[2px] -translate-y-1/2',
            onLeft
              ? 'left-full w-6 lg:left-auto lg:right-full lg:w-16'
              : 'left-full w-6 lg:w-16'
          )}
        />
      </span>

      <div className={cn('flex', onLeft ? 'lg:col-start-1 lg:justify-end' : 'lg:col-start-2')}>
        {card}
      </div>
    </div>
  );
}
