import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { projects } from '@/content/projects';
import { Section } from './Section';
import { StatusDot } from '@/components/widgets/StatusDot';
import { ArrowRight } from '@/components/icons';
import { cn } from '@/lib/cn';
import type { Project } from '@/types/content';

const featured = projects.filter((p) => p.featured);

export function WorkIndex() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <Section
      id="work"
      index="02"
      label="Selected work"
      title="Four things I've built, and why they're built that way."
    >
      <ul
        className="-mt-2"
        onMouseLeave={() => setActive(null)}
      >
        {featured.map((project, i) => (
          <WorkRow
            key={project.slug}
            project={project}
            n={i + 1}
            dimmed={active !== null && active !== i}
            onActivate={() => setActive(i)}
          />
        ))}
      </ul>

      <div className="mt-10 border-t border-hairline pt-6">
        <RouterLink
          to="/work"
          className="group inline-flex items-center gap-2 font-mono text-sm text-secondary transition-colors hover:text-accent"
        >
          View all {projects.length} projects
          <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </RouterLink>
      </div>
    </Section>
  );
}

interface WorkRowProps {
  project: Project;
  n: number;
  dimmed: boolean;
  onActivate: () => void;
}

function WorkRow({ project, n, dimmed, onActivate }: WorkRowProps) {
  const topMetric = project.metrics[0];
  const index = String(n).padStart(2, '0');

  return (
    <li
      className={cn(
        'group border-b border-hairline transition-opacity duration-300',
        dimmed ? 'opacity-40' : 'opacity-100'
      )}
      onMouseEnter={onActivate}
      onFocus={onActivate}
    >
      <RouterLink
        to={`/work/${project.slug}`}
        className="block py-6 outline-none md:py-7"
        aria-label={`${project.title} — ${project.tagline}`}
      >
        <div className="flex items-baseline gap-4 md:gap-6">
          <span className="font-mono text-xs text-muted tnum pt-2">{index}</span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h3
                className={cn(
                  'text-h2 font-semibold leading-[1.05] tracking-[-0.02em] text-fg',
                  'transition-[transform,color] duration-300 ease-[var(--ease-standard)]',
                  'group-hover:translate-x-2 group-hover:text-accent group-focus-visible:translate-x-2 group-focus-visible:text-accent'
                )}
              >
                {project.title}
              </h3>
              <span className="font-mono text-xs text-muted tnum">{project.year}</span>
              <StatusDot status={project.status} />
            </div>

            <p className="mt-2 max-w-[52ch] text-secondary">{project.tagline}</p>

            {/* Transform-free reveal: grid-rows 0fr -> 1fr. Always open on touch. */}
            <div
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-[var(--ease-standard)]',
                'grid-rows-[0fr] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]',
                '[@media(hover:none)]:grid-rows-[1fr]'
              )}
            >
              <div className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4">
                  {topMetric && (
                    <span className="font-mono text-sm text-fg">
                      <span className="text-accent">{topMetric.value}</span>{' '}
                      <span className="text-secondary">{topMetric.label}</span>
                    </span>
                  )}
                  <span className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[0.6875rem] text-muted"
                      >
                        {s}
                      </span>
                    ))}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-secondary">
                    Case study <ArrowRight className="text-sm" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </RouterLink>
    </li>
  );
}
