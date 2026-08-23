import { journey, journeyIntro, type JourneyEntry, type JourneyKind } from '@/content/journey';
import { Section } from './Section';
import { Reveal, RevealItem } from '@/components/primitives/Reveal';
import { formatDuration, formatMonthYear } from '@/lib/format';
import { cn } from '@/lib/cn';

const KIND: Record<JourneyKind, { prefix: string; dot: string; text: string }> = {
  EDU: { prefix: 'EDU://', dot: 'bg-info', text: 'text-info' },
  WORK: { prefix: 'WORK://', dot: 'bg-accent', text: 'text-accent' },
  CERT: { prefix: 'CERT://', dot: 'bg-warn', text: 'text-warn' },
};

// Derived from the array — add an entry and everything renumbers/re-spans.
const total = journey.length;
const startYear = journey.reduce(
  (min, e) => Math.min(min, Number(e.start.slice(0, 4)) || min),
  Number.POSITIVE_INFINITY
);
const sinceLabel = Number.isFinite(startYear) ? `Since ${startYear}` : '';

export function Journey() {
  return (
    <Section
      id="journey"
      index="02"
      label="My Journey"
      title="How I got here — and where it's still going."
      intro={journeyIntro}
    >
      <div className="mb-10 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">
        <span>
          <span className="text-fg tnum">{total}</span> milestones
        </span>
        {sinceLabel && <span className="tnum">{sinceLabel}</span>}
        <span className="hidden items-center gap-4 lg:flex">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-info" aria-hidden="true" /> Education
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" /> Experience
          </span>
        </span>
      </div>

      <Reveal stagger>
        <ol className="relative mx-auto max-w-4xl">
          {/* The partition: left rail on mobile, centre line from lg up. Spans the
              whole list, so it grows with every entry. */}
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-2 top-3 w-px bg-hairline-strong lg:left-1/2 lg:-translate-x-1/2"
          />
          {journey.map((entry, i) => (
            <RevealItem as="li" key={`${entry.org}-${entry.start}`}>
              <Entry entry={entry} n={i + 1} />
            </RevealItem>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}

function Entry({ entry, n }: { entry: JourneyEntry; n: number }) {
  const meta = KIND[entry.kind];
  const onLeft = entry.kind === 'EDU'; // education left, work/cert right
  const ongoing = entry.end === 'present';
  const range = `${formatMonthYear(entry.start)} — ${formatMonthYear(entry.end)}`;
  const duration = formatDuration(entry.start, entry.end);

  const card = (
    <div className="relative overflow-hidden rounded-2xl border border-hairline bg-surface/60 p-5 shadow-[var(--shadow)]">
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
      {entry.detail && (
        <p className="mt-3 text-sm leading-relaxed text-muted">{entry.detail}</p>
      )}
    </div>
  );

  return (
    <div className="relative pb-8 pl-10 last:pb-0 lg:grid lg:grid-cols-2 lg:gap-x-14 lg:pl-0">
      {/* node on the partition */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-2 z-10 h-4 w-4 rounded-full border-4 border-canvas lg:left-1/2 lg:-translate-x-1/2',
          meta.dot,
          ongoing && 'ring-4 ring-[color-mix(in_srgb,var(--color-accent)_25%,transparent)]'
        )}
      />
      <div className={cn(onLeft ? 'lg:col-start-1 lg:pr-9' : 'lg:col-start-2 lg:pl-9')}>{card}</div>
    </div>
  );
}
