import { Link as RouterLink } from 'react-router-dom';
import { projects } from '@/content/projects';
import { Section } from './Section';
import { Reveal } from '@/components/primitives/Reveal';
import { ImagePlaceholder } from '@/components/primitives/ImagePlaceholder';
import { Media } from '@/components/primitives/Media';
import { StatusDot } from '@/components/widgets/StatusDot';
import { ArrowUpRight, ArrowRight } from '@/components/icons';
import { cn } from '@/lib/cn';
import type { Project } from '@/types/content';

const featured = projects.filter((p) => p.featured);

export function Projects() {
  return (
    <Section
      id="projects"
      index="03"
      label="Projects"
      title="Selected builds, and the thinking behind them."
    >
      <div className="space-y-16 md:space-y-24">
        {featured.map((project, i) => (
          <Reveal key={project.slug}>
            <ProjectCard project={project} n={i + 1} total={featured.length} flip={i % 2 === 1} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function ProjectCard({
  project,
  n,
  total,
  flip,
}: {
  project: Project;
  n: number;
  total: number;
  flip: boolean;
}) {
  const challenge = project.caseStudy?.challenges[0]?.challenge;
  const topMetric = project.metrics[0];
  const liveLink = project.links.find((l) => l.kind === 'live');

  return (
    <article className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      {/* Visual */}
      <div className={cn('min-w-0', flip && 'md:order-2')}>
        {project.cover ? (
          <Media
            src={project.cover.src}
            alt={project.cover.alt}
            aspectRatio="4 / 3"
            className="rounded-xl"
          />
        ) : (
          <ImagePlaceholder label={`IMG://${String(n).padStart(2, '0')}`} aspect="4 / 3" />
        )}
      </div>

      {/* Details */}
      <div className={cn('min-w-0', flip && 'md:order-1')}>
        <div className="flex items-center gap-3 font-mono text-xs text-muted">
          <span className="tnum">
            {String(n).padStart(2, '0')} <span className="text-hairline-strong">/</span>{' '}
            {String(total).padStart(2, '0')}
          </span>
          {project.category && (
            <span className="uppercase tracking-[0.12em] text-accent">{project.category}</span>
          )}
        </div>

        <h3 className="mt-3 text-h2 font-semibold leading-[1.05] tracking-[-0.02em]">
          {project.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono text-xs text-muted tnum">{project.year}</span>
          <StatusDot status={project.status} />
        </div>

        <p className="mt-4 max-w-[56ch] text-lead leading-relaxed text-secondary text-pretty">
          {project.tagline}
        </p>

        {challenge && (
          <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-muted">
            <span className="font-mono uppercase tracking-wide text-fg">Challenge:</span>{' '}
            {challenge}
          </p>
        )}

        {topMetric && (
          <p className="mt-4 font-mono text-sm">
            <span className="text-accent">{topMetric.value}</span>{' '}
            <span className="text-secondary">{topMetric.label}</span>
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 5).map((s) => (
            <span
              key={s}
              className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[0.6875rem] text-muted"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <RouterLink
            to={`/work/${project.slug}`}
            className="group inline-flex items-center gap-2 font-mono text-sm uppercase tracking-[0.1em] text-fg transition-colors hover:text-accent"
          >
            Open case
            <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
          </RouterLink>
          {liveLink && (
            <a
              href={liveLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-sm text-secondary transition-colors hover:text-accent"
            >
              {liveLink.label}
              <ArrowUpRight className="text-[0.85em]" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
