import { useEffect, useRef, type CSSProperties } from 'react';
import { journey, type JourneyEntry, type JourneyKind } from '@/content/journey';
import { Reveal, RevealItem } from '@/components/primitives/Reveal';
import { formatDuration, formatMonthYear } from '@/lib/format';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/cn';

/** Each kind of stop is a colour ball: education blue, work red, certification pink. */
const KIND: Record<JourneyKind, { label: string; ball: string }> = {
  EDU: { label: 'Education', ball: 'var(--ball-blue)' },
  WORK: { label: 'Work', ball: 'var(--ball-red)' },
  CERT: { label: 'Certification', ball: 'var(--ball-pink)' },
};

const total = journey.length;

/**
 * The Journey timeline: a centre line drawn in chalk that fills top→down with
 * scroll. Each stop is a colour ball on the line with a connector to its card;
 * as the fill passes a ball, the ball takes its colour and the card lights. One rAF-throttled scroll pass drives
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
          className="absolute bottom-3 left-[11px] top-3 w-[2px] lg:left-1/2 lg:-translate-x-1/2"
        >
          <span className="absolute inset-0 rounded-full bg-hairline-strong" />
          <span
            ref={fillRef}
            className="absolute inset-x-0 top-0 rounded-full bg-[color-mix(in_srgb,var(--ivory)_85%,transparent)]"
            style={{ height: '0px' }}
          />
        </span>

        {journey.map((entry, i) => (
          <RevealItem
            as="li"
            key={`${entry.org}-${entry.start}`}
            variant={entry.kind === 'EDU' ? 'left' : 'right'}
          >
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
      className="journey-card relative w-full rounded-xl border-2 border-hairline bg-surface p-6 md:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-secondary">
          {meta.label}
        </span>
        <span className="font-mono text-xs text-muted tnum">
          {String(n).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
      <h3 className="display mt-4 text-h3 leading-[0.95] text-fg">{entry.title}</h3>
      <p className="mt-3 font-medium text-fg">
        {entry.org}
        {entry.location && <span className="font-normal text-secondary"> · {entry.location}</span>}
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-secondary tnum">
        <span>{range}</span>
        <span aria-hidden="true" className="text-muted">
          ·
        </span>
        <span>{duration}</span>
        {ongoing && (
          <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 font-sans text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-accent-fg">
            Current
          </span>
        )}
      </p>
      {entry.detail && (
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-secondary">{entry.detail}</p>
      )}
    </div>
  );

  return (
    <div
      className="relative pb-10 pl-12 last:pb-0 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-20 lg:pl-0"
      style={{ '--kind': meta.ball } as CSSProperties}
    >
      {/* Diamond node on the line, with a connector toward its card. */}
      <span
        ref={setNode}
        aria-hidden="true"
        className={cn(
          'journey-node absolute left-0 top-6 z-10 lg:left-1/2 lg:-translate-x-1/2',
          ongoing && 'is-current'
        )}
      >
        <span
          className="jn-ball ball block h-6 w-6"
          style={{ '--ball': meta.ball } as CSSProperties}
        />
        {/* connector: to the right on mobile; on the card's side at lg. Its length is
            exactly half the column gap (gap-x-20 = 5rem) minus the ball's radius, so it
            stops at the card's border instead of running into its text. */}
        <span
          className={cn(
            'jn-connector absolute top-1/2 h-[2px] -translate-y-1/2',
            onLeft
              ? 'left-full w-6 lg:left-auto lg:right-full lg:w-[1.75rem]'
              : 'left-full w-6 lg:w-[1.75rem]'
          )}
        />
      </span>

      <div className={cn('flex', onLeft ? 'lg:col-start-1 lg:justify-end' : 'lg:col-start-2')}>
        {card}
      </div>
    </div>
  );
}
