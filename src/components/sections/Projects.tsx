import { Link as RouterLink } from 'react-router-dom';
import { projects } from '@/content/projects';
import { Section } from './Section';
import { Reveal } from '@/components/primitives/Reveal';
import { ImagePlaceholder } from '@/components/primitives/ImagePlaceholder';
import { Media } from '@/components/primitives/Media';
import { StatusDot } from '@/components/widgets/StatusDot';
import { ArrowUpRight, ArrowRight } from '@/components/icons';
import type { Project } from '@/types/content';

const featured = projects.filter((p) => p.featured);

export function Projects() {
  return (
    <Section
      id="projects"
      index="03"
      label="Projects"
      title={
        <span className="font-serif text-[1.15em] italic tracking-normal">
          Selected builds, and the thinking behind them.
        </span>
      }
      // On very wide screens the content column grows by exactly the extra gap so
      // the image and text keep their size — they just sit farther apart. Above
      // 1900px it widens further so the details column can reach its full 666px.
      contentClassName="max-w-[87.5rem] 2xl:max-w-[103.5rem] wide:max-w-[122rem]"
    >
      <div className="space-y-24 md:space-y-32">
        {featured.map((project, i) => (
          <Reveal key={project.slug}>
            <ProjectCard project={project} n={i + 1} total={featured.length} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/** Circular "PROJET NN |0T" badge, jcedrik-style. */
function ProjectBadge({ n, total }: { n: number; total: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full border border-accent/40"
      style={{
        background:
          'radial-gradient(circle at 32% 28%, color-mix(in srgb, var(--color-accent) 22%, transparent), transparent 68%)',
      }}
    >
      <span className="absolute inset-1.5 rounded-full ring-1 ring-inset ring-accent/15" />
      <span className="text-center leading-none">
        <span className="block font-mono text-[0.5rem] uppercase tracking-[0.28em] text-muted">
          Projet
        </span>
        <span className="mt-1.5 block font-mono text-2xl font-bold text-fg tnum">
          {String(n).padStart(2, '0')}
        </span>
        <span className="mt-0.5 block font-mono text-[0.5rem] text-muted tnum">
          |{String(total).padStart(2, '0')}
        </span>
      </span>
    </div>
  );
}

function ProjectCard({ project, n, total }: { project: Project; n: number; total: number }) {
  const challenge = project.caseStudy?.challenges[0]?.challenge;
  const topMetric = project.metrics[0];
  const liveLink = project.links.find((l) => l.kind === 'live');

  return (
    <article className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-24 xl:gap-32 2xl:gap-96 wide:grid-cols-[minmax(0,1fr)_666px]">
      {/* Visual — larger, on the left. Nudged slightly right on wide screens. */}
      <div className="min-w-0 wide:translate-x-[20px]">
        {project.cover ? (
          <Media
            src={project.cover.src}
            alt={project.cover.alt}
            aspectRatio="4 / 3"
            className="rounded-2xl border border-hairline shadow-[var(--shadow)]"
          />
        ) : (
          <ImagePlaceholder label={`IMG://${String(n).padStart(2, '0')}`} aspect="4 / 3" />
        )}
      </div>

      {/* Details — on the right. Nudged slightly left on wide screens. */}
      <div className="min-w-0 wide:-translate-x-[80px]">
        <div className="flex items-center gap-5">
          <ProjectBadge n={n} total={total} />
          <span className="inline-flex items-center rounded-full border border-hairline px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-accent">
            {project.category ?? project.kind}
          </span>
        </div>

        <h3 className="mt-6 text-h2 font-semibold leading-[1.05] tracking-[-0.02em]">
          {project.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono text-xs text-muted tnum">{project.year}</span>
          <StatusDot status={project.status} />
        </div>

        <p className="mt-4 max-w-[52ch] text-lead leading-relaxed text-secondary text-pretty">
          {project.tagline}
        </p>

        {challenge && (
          <div className="mt-5 border-l-2 border-hairline-strong pl-4">
            <p className="max-w-[52ch] text-sm leading-relaxed text-muted">
              <span className="font-mono uppercase tracking-wide text-fg">Challenge:</span>{' '}
              {challenge}
            </p>
          </div>
        )}

        {topMetric && (
          <p className="mt-5 font-mono text-sm">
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

        {/* Full-width open-case button. */}
        <RouterLink
          to={`/work/${project.slug}`}
          className="group mt-8 flex items-center justify-between rounded-xl border border-hairline px-5 py-4 font-mono text-sm uppercase tracking-[0.1em] text-fg transition-colors hover:border-accent hover:text-accent"
        >
          Open case
          <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </RouterLink>

        {liveLink && (
          <a
            href={liveLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-sm text-secondary transition-colors hover:text-accent"
          >
            {liveLink.label}
            <ArrowUpRight className="text-[0.85em]" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}
