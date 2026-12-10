import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Seo } from '@/components/layout/Seo';
import { caseStudySeo } from '@/content/seo';
import { projects } from '@/content/projects';
import { creativeWorkJsonLd } from '@/lib/jsonld';
import { Container } from '@/components/primitives/Container';
import { Button } from '@/components/primitives/Button';
import { StatusDot } from '@/components/widgets/StatusDot';
import { useActiveSection } from '@/hooks/useActiveSection';
import { ArrowRight } from '@/components/icons';
import { Media } from '@/components/primitives/Media';
import { cn } from '@/lib/cn';
import NotFound from './NotFound';

export default function CaseStudy() {
  const { slug } = useParams<{ slug: string }>();
  const idx = projects.findIndex((p) => p.slug === slug);
  const project = projects[idx];

  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  const cs = project?.caseStudy;
  const sections = useMemo(() => {
    if (!cs) return [];
    const s: { id: string; label: string }[] = [
      { id: 'cs-context', label: 'Context' },
      { id: 'cs-problem', label: 'Problem' },
      { id: 'cs-approach', label: 'Approach' },
    ];
    if (cs.architecture) s.push({ id: 'cs-architecture', label: 'Architecture' });
    if (cs.challenges.length) s.push({ id: 'cs-challenges', label: 'Challenges' });
    s.push({ id: 'cs-outcome', label: 'Outcome' });
    if (cs.learnings.length) s.push({ id: 'cs-learnings', label: 'Learnings' });
    return s;
  }, [cs]);

  const active = useActiveSection(sections.map((s) => s.id));

  if (!project) return <NotFound />;

  const prev = projects[(idx - 1 + projects.length) % projects.length]!;
  const next = projects[(idx + 1) % projects.length]!;

  return (
    <>
      <Seo meta={caseStudySeo(project.slug)} jsonLd={creativeWorkJsonLd(project)} />

      {/* Reading progress: top bar on mobile, mirrors the sticky sub-nav on desktop. */}
      <div
        className="fixed inset-x-0 top-0 z-30 h-0.5 bg-accent lg:hidden"
        style={{ transform: `scaleX(${progress})`, transformOrigin: 'left' }}
        aria-hidden="true"
      />

      <Container className="py-16 md:py-24">
        <RouterLink
          to="/#projects"
          className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary transition-colors duration-200 hover:text-fg"
        >
          <span className="transition-transform duration-200 ease-[var(--ease-out-quart)] group-hover:-translate-x-0.5">
            ←
          </span>
          Back to projects
        </RouterLink>

        <header className="mt-8 border-b border-hairline pb-10">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs text-muted tnum">{project.year}</span>
            <StatusDot status={project.status} />
            {project.confidential && (
              <span className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[0.6875rem] uppercase tracking-wide text-muted">
                Details generalized
              </span>
            )}
          </div>
          <h1
            tabIndex={-1}
            className="display mt-5 max-w-[16ch] text-h1 text-fg outline-none"
          >
            {project.title}
          </h1>
          <p className="mt-5 max-w-[56ch] text-lead text-fg text-pretty">{project.tagline}</p>

          <dl className="mt-8 grid gap-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Role</dt>
              <dd className="mt-1.5 text-sm text-secondary">{project.role}</dd>
            </div>
            {project.caseStudy?.teamSize !== undefined && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Team</dt>
                <dd className="mt-1.5 text-sm text-secondary">
                  {project.caseStudy.teamSize === 1
                    ? 'Solo'
                    : `${project.caseStudy.teamSize} people`}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Stack</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {project.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-hairline-strong px-2.5 py-0.5 text-xs font-medium text-secondary"
                  >
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          </dl>

          {project.metrics.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {project.metrics.map((m) => (
                <li key={`${m.value}-${m.label}`}>
                  <div className="display text-[3.5rem] leading-[0.85] text-accent tnum">{m.value}</div>
                  <div className="mt-1 font-semibold text-fg">{m.label}</div>
                  {m.note && <div className="text-sm text-secondary">{m.note}</div>}
                </li>
              ))}
            </ul>
          )}

          {project.links.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.links.map((link) => (
                <Button key={link.href} href={link.href} external variant="secondary" size="sm">
                  {link.label}
                </Button>
              ))}
            </div>
          )}
        </header>

        {project.cover && (
          <div className="mt-12 rounded-lg bg-[var(--ivory)] p-2 md:p-3">
            <Media
              src={project.cover.src}
              alt={project.cover.alt}
              aspectRatio="16 / 9"
              priority
              className="rounded-[4px]"
            />
          </div>
        )}

        {cs ? (
          <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_16rem] lg:gap-16">
            <article className="min-w-0 space-y-14">
              <Block id="cs-context" index="01" label="Context">
                <Prose>{cs.context}</Prose>
              </Block>
              <Block id="cs-problem" index="02" label="Problem">
                <Prose>{cs.problem}</Prose>
              </Block>
              <Block id="cs-approach" index="03" label="Approach">
                <ol className="space-y-4">
                  {cs.approach.map((a, i) => (
                    <li key={i} className="flex gap-4">
                      <span className="font-mono text-xs text-muted tnum pt-1">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <p className="max-w-[64ch] leading-relaxed text-fg text-pretty">
                        <Emph text={a} />
                      </p>
                    </li>
                  ))}
                </ol>
              </Block>

              {cs.architecture && (
                <Block id="cs-architecture" index="04" label="Architecture">
                  <Prose>{cs.architecture.summary}</Prose>
                  <ul className="mt-5 space-y-3">
                    {cs.architecture.notes.map((note, i) => (
                      <li key={i} className="flex gap-3 text-secondary">
                        <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span className="max-w-[64ch] leading-relaxed">{note}</span>
                      </li>
                    ))}
                  </ul>
                </Block>
              )}

              {cs.challenges.length > 0 && (
                <Block id="cs-challenges" index="05" label="Challenges">
                  <ul className="space-y-6">
                    {cs.challenges.map((c, i) => (
                      <li key={i} className="rounded-xl border-2 border-hairline p-5 md:p-6">
                        <p className="font-medium text-fg">{c.challenge}</p>
                        <p className="mt-2 flex gap-2 text-secondary">
                          <ArrowRight className="mt-1 shrink-0 text-accent" />
                          <span className="max-w-[60ch] leading-relaxed">{c.resolution}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </Block>
              )}

              <Block id="cs-outcome" index="06" label="Outcome">
                <Prose>{cs.outcome}</Prose>
              </Block>

              {cs.learnings.length > 0 && (
                <Block id="cs-learnings" index="07" label="Learnings">
                  <ul className="space-y-3">
                    {cs.learnings.map((l, i) => (
                      <li key={i} className="flex gap-3 text-fg">
                        <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span className="max-w-[64ch] leading-relaxed text-pretty">{l}</span>
                      </li>
                    ))}
                  </ul>
                </Block>
              )}
            </article>

            <nav aria-label="On this page" className="hidden lg:block">
              <div className="sticky top-24 space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">On this page</p>
                <div className="h-0.5 w-full overflow-hidden rounded bg-hairline">
                  <div
                    className="h-full bg-accent"
                    style={{ transform: `scaleX(${progress})`, transformOrigin: 'left' }}
                  />
                </div>
                <ul className="space-y-1 pt-1">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className={cn(
                          'block py-1 text-sm transition-colors duration-200',
                          active === s.id ? 'text-accent' : 'text-secondary hover:text-fg'
                        )}
                        aria-current={active === s.id ? 'true' : undefined}
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          </div>
        ) : (
          <p className="mt-12 max-w-[60ch] text-secondary">
            A full write-up for this one isn&apos;t published. The summary, stack and links above
            cover what it is and where to find it.
          </p>
        )}

        {/* Prev / next, wrapping at both ends. Hidden when there's a single project. */}
        {projects.length > 1 ? (
          <nav
            aria-label="More projects"
            className="mt-20 grid gap-4 border-t border-hairline pt-8 sm:grid-cols-2"
          >
            <RouterLink to={`/work/${prev.slug}`} className="group text-left">
              <span className="font-mono text-xs text-muted">← Previous</span>
              <div className="mt-1 text-h3 font-semibold text-fg transition-colors group-hover:text-accent">
                {prev.title}
              </div>
            </RouterLink>
            <RouterLink to={`/work/${next.slug}`} className="group sm:text-right">
              <span className="font-mono text-xs text-muted">Next →</span>
              <div className="mt-1 text-h3 font-semibold text-fg transition-colors group-hover:text-accent">
                {next.title}
              </div>
            </RouterLink>
          </nav>
        ) : (
          <nav className="mt-20 border-t border-hairline pt-8">
            <RouterLink
              to="/#projects"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary transition-colors duration-200 hover:text-fg"
            >
              ← Back to projects
            </RouterLink>
          </nav>
        )}
      </Container>
    </>
  );
}

function Block({
  id,
  index,
  label,
  children,
}: {
  id: string;
  index: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24">
      <h2 id={`${id}-h`} className="mb-5 flex items-baseline gap-3 font-sans">
        <span className="font-mono text-xs font-normal text-muted tnum">{index}</span>{' '}
        <span className="display text-h3 text-fg">{label}</span>
      </h2>
      {children}
    </section>
  );
}

function Prose({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[64ch] text-lead leading-relaxed text-secondary text-pretty">
      {typeof children === 'string' ? <Emph text={children} /> : children}
    </p>
  );
}

/** Renders the content's *single-asterisk* emphasis as <em> instead of literal asterisks. */
function Emph({ text }: { text: string }): ReactNode {
  const parts = text.split(/\*([^*]+)\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <em key={i} className="font-semibold not-italic text-fg">
        {part}
      </em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}
