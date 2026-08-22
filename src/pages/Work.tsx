import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Seo } from '@/components/layout/Seo';
import { seo } from '@/content/seo';
import { projects } from '@/content/projects';
import { Container } from '@/components/primitives/Container';
import { StatusDot } from '@/components/widgets/StatusDot';
import { ArrowRight } from '@/components/icons';
import { cn } from '@/lib/cn';
import type { ProjectKind } from '@/types/content';

const KIND_LABEL: Record<ProjectKind, string> = {
  product: 'Product',
  internal: 'Internal',
  game: 'Game',
  experiment: 'Experiment',
  oss: 'Open source',
};

type Filter = 'all' | ProjectKind;

export default function Work() {
  const [filter, setFilter] = useState<Filter>('all');

  const kinds = useMemo(
    () => Array.from(new Set(projects.map((p) => p.kind))),
    []
  );
  const filtered = filter === 'all' ? projects : projects.filter((p) => p.kind === filter);

  return (
    <>
      <Seo meta={seo.work} />
      <Container className="py-20 md:py-28">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          01 — All work · {projects.length}
        </p>
        <h1
          tabIndex={-1}
          className="mt-5 max-w-[18ch] text-h1 font-semibold tracking-[-0.03em] outline-none"
        >
          Everything, not just the highlight reel.
        </h1>

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter projects by kind">
          <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
            All
          </FilterChip>
          {kinds.map((k) => (
            <FilterChip key={k} active={filter === k} onClick={() => setFilter(k)}>
              {KIND_LABEL[k]}
            </FilterChip>
          ))}
        </div>

        <ul className="mt-8" aria-live="polite">
          {filtered.map((project, i) => (
            <li key={project.slug} className="border-t border-hairline last:border-b">
              <RouterLink
                to={`/work/${project.slug}`}
                className="group flex flex-col gap-2 py-6 md:flex-row md:items-baseline md:gap-8"
              >
                <span className="font-mono text-xs text-muted tnum md:pt-1.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="text-h3 font-semibold text-fg transition-colors group-hover:text-accent">
                      {project.title}
                    </h2>
                    <span className="font-mono text-xs text-muted tnum">{project.year}</span>
                    <span className="font-mono text-[0.6875rem] uppercase tracking-wide text-muted">
                      {KIND_LABEL[project.kind]}
                    </span>
                  </div>
                  <p className="mt-1 max-w-[60ch] text-secondary">{project.tagline}</p>
                </div>
                <div className="flex items-center gap-4 md:pt-1">
                  <StatusDot status={project.status} />
                  <ArrowRight className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                </div>
              </RouterLink>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'min-h-[44px] rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-wide transition-colors',
        active
          ? 'border-accent text-accent'
          : 'border-hairline text-secondary hover:border-hairline-strong hover:text-fg'
      )}
    >
      {children}
    </button>
  );
}
