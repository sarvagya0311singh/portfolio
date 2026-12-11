import { Link as RouterLink } from 'react-router-dom';
import { projects } from '@/content/projects';
import { Section } from './Section';
import { Reveal } from '@/components/primitives/Reveal';
import { ImagePlaceholder } from '@/components/primitives/ImagePlaceholder';
import { Media } from '@/components/primitives/Media';
import { StatusDot } from '@/components/widgets/StatusDot';
import { ArrowUpRight, ArrowRight } from '@/components/icons';
import type { Project } from '@/types/content';
import { cn } from '@/lib/cn';
import { Magnetic } from '@/components/primitives/Magnetic';

const featured = projects.filter((p) => p.featured);

/**
 * Projects sit on the ivory ground, like a scorecard laid on the table edge:
 * the one light region in the page, so the work is the brightest thing in it.
 */
export function Projects() {
  return (
    <Section
      id="projects"
      index="03"
      label="Projects"
      ball="brown"
      ground="ivory"
      title="Selected builds, and the thinking behind them."
      contentClassName="max-w-[87.5rem]"
    >
      <div className="space-y-28 md:space-y-40">
        {featured.map((project, i) => (
          <div key={project.slug}>
            <ProjectCard project={project} n={i + 1} total={featured.length} flip={i % 2 === 1} />
          </div>
        ))}
      </div>
    </Section>
  );
}

/** `flip` puts the details on the left and the image on the right (alternating rows). */
function ProjectCard({
  project,
  n,
  total,
  flip = false,
}: {
  project: Project;
  n: number;
  total: number;
  flip?: boolean;
}) {
  const challenge = project.caseStudy?.challenges[0]?.challenge;
  const topMetric = project.metrics[0];
  const liveLink = project.links.find((l) => l.kind === 'live');
  const href = `/work/${project.slug}`;

  return (
    <article
      className={cn(
        'grid items-center gap-10 lg:gap-16 xl:gap-24',
        flip
          ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]'
          : 'lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]'
      )}
    >
      {/* Visual: the cover opens the case study too, so the biggest thing is clickable.
          It wipes open from the top; the details slide in from the other side. */}
      <Reveal variant="clip" className={cn('min-w-0', flip && 'lg:order-2')}>
        <RouterLink
          to={href}
          tabIndex={-1}
          data-cursor="Open case"
          className="project-cover group/cover relative block min-w-0 overflow-hidden rounded-lg bg-[#0f1a14] p-2 shadow-[0_30px_60px_-30px_rgb(15_26_20_/_0.55)] md:p-3"
        >
          {project.cover ? (
            <Media
              src={project.cover.src}
              alt={project.cover.alt}
              aspectRatio={project.cover.aspectRatio ?? '4 / 3'}
              className="rounded-[4px]"
            />
          ) : (
            <ImagePlaceholder label={`IMG://${String(n).padStart(2, '0')}`} aspect="4 / 3" />
          )}
        </RouterLink>
      </Reveal>

      <Reveal variant={flip ? 'left' : 'right'} className={cn('min-w-0', flip && 'lg:order-1')}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-fg px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-canvas">
            <span aria-hidden="true" className="ball h-2.5 w-2.5" />
            {project.category ?? project.kind}
          </span>
          {total > 1 && (
            <span className="font-mono text-xs text-muted tnum">
              {String(n).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          )}
        </div>

        <h3 className="display mt-6 text-h1 leading-[0.88] text-fg">{project.title}</h3>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono text-xs text-secondary tnum">{project.year}</span>
          <StatusDot status={project.status} />
        </div>

        <p className="mt-6 max-w-[48ch] text-lead leading-[1.45] text-fg text-pretty">
          {project.tagline}
        </p>

        {challenge && (
          <div className="mt-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">Challenge</p>
            <p className="mt-2 max-w-[52ch] text-[0.9375rem] leading-relaxed text-secondary">
              {challenge}
            </p>
          </div>
        )}

        {topMetric && (
          <p className="mt-8 flex items-baseline gap-3 border-y border-hairline-strong py-4">
            <span className="display text-[3.5rem] leading-[0.8] text-fg tnum">
              {topMetric.value}
            </span>
            <span className="text-base font-semibold text-secondary">{topMetric.label}</span>
          </p>
        )}

        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Stack">
          {project.stack.slice(0, 5).map((s) => (
            <li
              key={s}
              className="rounded-full border border-hairline-strong px-2.5 py-1 text-xs font-medium text-secondary"
            >
              {s}
            </li>
          ))}
        </ul>

        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Magnetic>
            <RouterLink
              to={href}
              className="group inline-flex min-h-[52px] items-center gap-3 rounded-full bg-fg py-3 pl-6 pr-3 text-base font-semibold text-canvas [transition:background-color_200ms_ease,transform_160ms_var(--ease-out-quart)] hover:bg-[var(--ball-red)] active:scale-[0.97]"
            >
              Open case
              <span className="grid h-8 w-8 place-items-center rounded-full bg-canvas text-fg transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5">
                <ArrowRight />
              </span>
            </RouterLink>
          </Magnetic>

          {liveLink && (
            <a
              href={liveLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-fg underline decoration-hairline-strong decoration-2 underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-[var(--ball-red)]"
            >
              {liveLink.label}
              <ArrowUpRight className="text-[0.9em] transition-transform duration-200 ease-[var(--ease-out-quart)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
      </Reveal>
    </article>
  );
}
