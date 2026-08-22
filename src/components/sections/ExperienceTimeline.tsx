import { experience } from '@/content/experience';
import { Section } from './Section';
import { formatDuration, formatMonthYear } from '@/lib/format';
import type { Highlight, Role } from '@/types/content';

const PRIMARY = 4;

export function ExperienceTimeline({ index = '04' }: { index?: string } = {}) {
  return (
    <Section id="experience" index={index} label="Experience" title="Where I've been putting the hours.">
      <ol className="space-y-14">
        {experience.map((role) => (
          <RoleEntry key={`${role.company}-${role.start}`} role={role} />
        ))}
      </ol>
    </Section>
  );
}

function RoleEntry({ role }: { role: Role }) {
  const primary = role.highlights.slice(0, PRIMARY);
  const rest = role.highlights.slice(PRIMARY);
  const dates = `${formatMonthYear(role.start)} — ${formatMonthYear(role.end)}`;
  const duration = formatDuration(role.start, role.end);

  return (
    <li className="grid gap-6 border-l border-hairline pl-6 md:grid-cols-[1fr_2fr] md:gap-10 md:border-l-0 md:pl-0">
      <div className="md:border-l md:border-hairline md:pl-6">
        <h3 className="text-h3 font-semibold text-fg">{role.company}</h3>
        {role.team && <p className="font-mono text-xs text-muted">{role.team}</p>}
        <p className="mt-2 text-secondary">{role.title}</p>
        <p className="mt-3 font-mono text-xs text-muted tnum">
          {dates} · {duration}
        </p>
        <p className="font-mono text-xs text-muted">{role.location}</p>
      </div>

      <div>
        <p className="mb-5 max-w-[60ch] text-secondary">{role.summary}</p>
        <ul className="space-y-4">
          {primary.map((h, i) => (
            <HighlightRow key={i} highlight={h} />
          ))}
        </ul>

        {rest.length > 0 && (
          <details className="group mt-4">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 font-mono text-xs uppercase tracking-wide text-secondary transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Show {rest.length} more</span>
              <span className="hidden group-open:inline">Show less</span>
              <span className="transition-transform group-open:rotate-180" aria-hidden="true">
                ↓
              </span>
            </summary>
            <ul className="mt-4 space-y-4">
              {rest.map((h, i) => (
                <HighlightRow key={i} highlight={h} />
              ))}
            </ul>
          </details>
        )}

        <div className="mt-6 flex flex-wrap gap-1.5">
          {role.stack.map((s) => (
            <span
              key={s}
              className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[0.6875rem] text-muted"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </li>
  );
}

function HighlightRow({ highlight }: { highlight: Highlight }) {
  return (
    <li className="flex gap-3 text-fg">
      <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
      <p className="max-w-[62ch] leading-relaxed">
        {highlight.text}
        {highlight.metric && (
          <span className="ml-1.5 whitespace-nowrap font-mono text-sm text-accent">
            {highlight.metric.value}
          </span>
        )}
      </p>
    </li>
  );
}
