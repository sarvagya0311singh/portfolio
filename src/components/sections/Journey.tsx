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

// Everything below is derived from the array — add an entry and it all updates.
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
      <div className="mb-8 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">
        <span>
          <span className="text-fg tnum">{total}</span> milestones
        </span>
        {sinceLabel && <span className="tnum">{sinceLabel}</span>}
      </div>

      <Reveal stagger>
        <ol className="relative">
          {/* The connector spans the whole list, so it grows with every entry. */}
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-px bg-hairline-strong"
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
  const ongoing = entry.end === 'present';
  const range = `${formatMonthYear(entry.start)} — ${formatMonthYear(entry.end)}`;
  const duration = formatDuration(entry.start, entry.end);

  return (
    <div className="relative grid gap-1 pb-12 pl-8 last:pb-0 md:grid-cols-[10rem_1fr] md:gap-6 md:pl-10">
      {/* node */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 border-canvas',
          meta.dot,
          ongoing && 'ring-4 ring-[color-mix(in_srgb,var(--color-accent)_25%,transparent)]'
        )}
      />
      <div className="md:text-right">
        <p className={cn('font-mono text-xs uppercase tracking-[0.12em]', meta.text)}>
          {meta.prefix}
        </p>
        <p className="mt-1 font-mono text-xs text-muted tnum">{range}</p>
        <p className="font-mono text-[0.6875rem] text-muted tnum">{duration}</p>
      </div>

      <div>
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-mono text-[0.6875rem] text-muted tnum">
            {String(n).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          {ongoing && (
            <span className="font-mono text-[0.6875rem] uppercase tracking-wide text-accent">
              Current
            </span>
          )}
        </div>
        <h3 className="mt-1 text-h3 font-semibold text-fg">{entry.title}</h3>
        <p className="mt-1 text-secondary">
          {entry.org}
          {entry.location && <span className="text-muted"> · {entry.location}</span>}
        </p>
        {entry.detail && (
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted">{entry.detail}</p>
        )}
      </div>
    </div>
  );
}
