import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { m } from 'motion/react';
import { SlidingTabs } from '@/components/primitives/SlidingTabs';
import { unlock } from '@/lib/achievements';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Seo } from '@/components/layout/Seo';
import { caseStudySeo } from '@/content/seo';
import { projects } from '@/content/projects';
import { creativeWorkJsonLd } from '@/lib/jsonld';
import { Container } from '@/components/primitives/Container';
import { Button } from '@/components/primitives/Button';
import { StatusDot } from '@/components/widgets/StatusDot';
import { ArrowRight } from '@/components/icons';
import { Media } from '@/components/primitives/Media';
import { SystemDiagram } from '@/components/widgets/SystemDiagram';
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
  type TabKey = 'overview' | 'architecture' | 'challenges' | 'screens';
  const tabs = useMemo(() => {
    if (!cs) return [] as { key: TabKey; label: string }[];
    const t: { key: TabKey; label: string }[] = [{ key: 'overview', label: 'Overview' }];
    if (cs.architecture) t.push({ key: 'architecture', label: 'Architecture' });
    if (cs.challenges.length || cs.learnings.length || cs.notDone?.length || cs.roadmap)
      t.push({ key: 'challenges', label: 'Challenges' });
    if (cs.gallery?.length) t.push({ key: 'screens', label: 'Screens' });
    return t;
  }, [cs]);
  const [tab, setTab] = useState<TabKey>('overview');
  const [dir, setDir] = useState(1);
  useEffect(() => setTab('overview'), [slug]);
  useEffect(() => {
    if (project) unlock('case');
  }, [project]);
  const reduced = usePrefersReducedMotion();
  const tabsTopRef = useRef<HTMLDivElement>(null);
  const select = (k: TabKey) => {
    if (k === tab) return;
    const from = tabs.findIndex((t) => t.key === tab);
    const to = tabs.findIndex((t) => t.key === k);
    setDir(to > from ? 1 : -1);
    setTab(k);
    // Keep the reader at the top of the new panel if they'd scrolled past it.
    const top = tabsTopRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) tabsTopRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };
  // Swipe between tabs on touch screens (horizontal flicks only; vertical scroll is untouched).
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x;
    const dy = e.clientY - s0.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = tabs.findIndex((t) => t.key === tab);
    const n = tabs[i + (dx < 0 ? 1 : -1)];
    if (n) select(n.key);
  };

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
          viewTransition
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
          <h1 tabIndex={-1} className="display mt-5 max-w-[16ch] text-h1 text-fg outline-none">
            {project.title}
          </h1>
          <p className="mt-5 max-w-[56ch] text-lead text-fg text-pretty">{project.tagline}</p>

          {cs?.notice && (
            <p className="mt-6 inline-flex max-w-[64ch] items-start gap-3 rounded-xl border-2 border-[color-mix(in_srgb,var(--accent)_55%,transparent)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] px-4 py-3 text-[0.9375rem] font-medium leading-snug text-fg">
              <span
                aria-hidden="true"
                className="ball mt-0.5 h-3.5 w-3.5"
                style={{ '--ball': 'var(--ball-yellow)' } as CSSProperties}
              />
              {cs.notice}
            </p>
          )}

          <dl className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Role</dt>
              <dd className="mt-1.5 text-sm text-secondary">{project.role}</dd>
            </div>
            {cs?.duration && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
                  Timeline
                </dt>
                <dd className="mt-1.5 text-sm text-secondary">{cs.duration}</dd>
              </div>
            )}
            {cs?.team && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Team</dt>
                <dd className="mt-1.5 text-sm text-secondary">{cs.team}</dd>
              </div>
            )}
            {!cs?.team && project.caseStudy?.teamSize !== undefined && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Team</dt>
                <dd className="mt-1.5 text-sm text-secondary">
                  {project.caseStudy.teamSize === 1
                    ? 'Solo'
                    : `${project.caseStudy.teamSize} people`}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2 lg:col-span-3">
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

          {project.metrics.length > 0 && !cs?.stats && (
            <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {project.metrics.map((m) => (
                <li key={`${m.value}-${m.label}`}>
                  <div className="display text-[3.5rem] leading-[0.85] text-accent tnum">
                    {m.value}
                  </div>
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
          {cs?.linkNote && (
            <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted">{cs.linkNote}</p>
          )}
        </header>

        {project.cover && (
          <div
            className="mt-12 rounded-lg bg-[var(--ivory)] p-2 md:p-3"
            style={{ viewTransitionName: `cover-${project.slug}` }}
          >
            <Media
              src={project.cover.src}
              alt={project.cover.alt}
              aspectRatio={project.cover.aspectRatio ?? '16 / 9'}
              priority
              className="rounded-[4px]"
            />
          </div>
        )}

        {cs?.stats && (
          <section aria-label="By the numbers" className="mt-12">
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border-2 border-hairline bg-hairline sm:grid-cols-3 lg:grid-cols-4">
              {cs.stats.map((m) => (
                <li key={m.label} className="bg-canvas p-4 md:p-5">
                  <div className="display text-[clamp(2.25rem,1.8rem+1.5vw,3.25rem)] leading-[0.85] text-accent tnum">
                    {m.value}
                  </div>
                  <div className="mt-2 text-sm font-medium leading-snug text-secondary">
                    {m.label}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {cs ? (
          <div ref={tabsTopRef} className="mt-12 scroll-mt-4">
            <div className="sticky top-3 z-20 mb-10 flex justify-center md:justify-start">
              <SlidingTabs
                mode="tabs"
                label={`${project.title} case study`}
                idPrefix="cs"
                items={tabs.map((t) => ({ ...t, controls: `cs-panel-${t.key}` }))}
                value={tab}
                onChange={select}
                className="cs-tabs"
              />
            </div>
            <div onPointerDown={onPointerDown} onPointerUp={onPointerUp} className="touch-pan-y">
              {tabs.map((t) => (
                <section
                  key={t.key}
                  id={`cs-panel-${t.key}`}
                  role="tabpanel"
                  aria-labelledby={`cs-tab-${t.key}`}
                  hidden={t.key !== tab}
                  tabIndex={0}
                  className="outline-none"
                >
                  <m.div
                    key={t.key === tab ? `on-${tab}` : `off-${t.key}`}
                    className="max-w-[60rem] space-y-16"
                    initial={t.key === tab && !reduced ? { opacity: 0, x: dir * 48 } : false}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {t.key === 'overview' && (
                      <>
                        <Block id="cs-context" index="01" label={cs.labels?.context ?? 'Context'}>
                          <Prose>{cs.context}</Prose>
                        </Block>
                        <Block id="cs-outcome" index="02" label="Outcome">
                          <Prose>{cs.outcome}</Prose>
                        </Block>
                        <Block id="cs-problem" index="03" label={cs.labels?.problem ?? 'Problem'}>
                          <Prose>{cs.problem}</Prose>
                        </Block>
                        <Block
                          id="cs-approach"
                          index="04"
                          label={cs.labels?.approach ?? 'Approach'}
                        >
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
                        {cs.features && cs.features.length > 0 && (
                          <Block id="cs-features" index="05" label="What's in it">
                            <div className="space-y-10">
                              {cs.features.map((g) => (
                                <div key={g.title}>
                                  <h3 className="text-lg font-bold text-fg">{g.title}</h3>
                                  <div className="mt-3">
                                    <Bullets items={g.items} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </Block>
                        )}
                        {cs.process && (
                          <Block id="cs-process" index="06" label="How I worked">
                            <Prose>{cs.process.summary}</Prose>
                            <div className="mt-5">
                              <Bullets items={cs.process.points} />
                            </div>
                          </Block>
                        )}
                      </>
                    )}
                    {t.key === 'architecture' && (
                      <>
                        {cs.architecture && (
                          <Block id="cs-architecture" index="01" label="Architecture">
                            <Prose>{cs.architecture.summary}</Prose>
                            {cs.architecture.flow && (
                              <SystemDiagram
                                nodes={cs.architecture.flow.nodes}
                                edges={cs.architecture.flow.edges}
                                label={`${project.title} system diagram`}
                              />
                            )}
                            {cs.architecture.flow && (
                              <h3 className="mb-3 mt-2 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                                Key rules
                              </h3>
                            )}
                            <Bullets items={cs.architecture.notes} />
                          </Block>
                        )}
                      </>
                    )}
                    {t.key === 'challenges' && (
                      <>
                        {cs.challenges.length > 0 && (
                          <Block id="cs-challenges" index="01" label="Challenges">
                            <ul className="grid gap-5 md:grid-cols-2">
                              {cs.challenges.map((c, i) => (
                                <li
                                  key={i}
                                  className="flex flex-col rounded-xl border-2 border-hairline p-5 md:p-6"
                                >
                                  {c.title && (
                                    <h3 className="display mb-3 text-[1.625rem] leading-none text-fg">
                                      {c.title}
                                    </h3>
                                  )}
                                  <p className="font-medium leading-relaxed text-fg">
                                    {c.challenge}
                                  </p>
                                  <p className="mt-3 flex gap-2 text-secondary">
                                    <ArrowRight className="mt-1 shrink-0 text-accent" />
                                    <span className="max-w-[60ch] leading-relaxed">
                                      {c.resolution}
                                    </span>
                                  </p>
                                </li>
                              ))}
                            </ul>
                          </Block>
                        )}
                        {cs.notDone && cs.notDone.length > 0 && (
                          <Block id="cs-not-done" index="02" label="Not done yet">
                            <Bullets items={cs.notDone} />
                          </Block>
                        )}
                        {cs.roadmap && (
                          <Block id="cs-roadmap" index="03" label="What's next">
                            <Prose>{cs.roadmap.summary}</Prose>
                            <div className="mt-5">
                              <Bullets items={cs.roadmap.items} />
                            </div>
                          </Block>
                        )}
                        {cs.learnings.length > 0 && (
                          <Block id="cs-learnings" index="04" label="Learnings">
                            <Bullets items={cs.learnings} tone="fg" />
                          </Block>
                        )}
                      </>
                    )}
                    {t.key === 'screens' && (
                      <>
                        {cs.gallery && cs.gallery.length > 0 && (
                          <Block id="cs-screens" index="01" label="Screens">
                            <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
                              {cs.gallery.map((g, i) => (
                                <li key={g.src} className={i === 0 ? 'sm:col-span-2' : undefined}>
                                  <figure>
                                    <a
                                      href={g.src}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      data-cursor="View"
                                      className="project-cover block overflow-hidden rounded-lg bg-[#05070c] p-1.5"
                                    >
                                      <Media
                                        src={g.src}
                                        alt={g.alt}
                                        aspectRatio="59 / 40"
                                        className="rounded-[4px]"
                                      />
                                      <span className="sr-only">
                                        (opens full size in a new tab)
                                      </span>
                                    </a>
                                    <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                      <span className="text-sm font-semibold text-fg">
                                        {g.caption}
                                      </span>
                                      <span className="text-xs font-medium text-muted">
                                        {g.source === 'live'
                                          ? 'Live capture'
                                          : 'Mockup from the real assets'}
                                      </span>
                                    </figcaption>
                                  </figure>
                                </li>
                              ))}
                            </ul>
                          </Block>
                        )}
                      </>
                    )}
                  </m.div>
                </section>
              ))}
            </div>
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
              viewTransition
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

function Bullets({ items, tone = 'secondary' }: { items: string[]; tone?: 'fg' | 'secondary' }) {
  return (
    <ul className="space-y-3">
      {items.map((t, i) => (
        <li key={i} className={cn('flex gap-3', tone === 'fg' ? 'text-fg' : 'text-secondary')}>
          <span
            aria-hidden="true"
            className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
          />
          <span className="max-w-[64ch] leading-relaxed text-pretty">
            <Emph text={t} />
          </span>
        </li>
      ))}
    </ul>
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
