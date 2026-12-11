import { useLayoutEffect, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { m, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { projects } from '@/content/projects';
import { Section } from './Section';
import { ImagePlaceholder } from '@/components/primitives/ImagePlaceholder';
import { Media } from '@/components/primitives/Media';
import { Magnetic } from '@/components/primitives/Magnetic';
import { Tilt } from '@/components/primitives/Tilt';
import { StatusDot } from '@/components/widgets/StatusDot';
import { ArrowUpRight, ArrowRight } from '@/components/icons';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { Project } from '@/types/content';
import { cn } from '@/lib/cn';

const featured = projects.filter((p) => p.featured);
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Projects on the mahogany ground, each on an ivory scorecard.
 *
 * Desktop: the section pins and the vertical scroll drives the cards sideways
 * (a horizontal strip with a progress bar). Phones, tablets and reduced
 * motion: a native swipe carousel that snaps card to card.
 */
export function Projects() {
  const wide = useMediaQuery('(min-width: 1024px)', false);
  const reduced = usePrefersReducedMotion();
  const pinned = wide && !reduced && featured.length > 1;

  return (
    <Section
      id="projects"
      index="03"
      label="Projects"
      ball="brown"
      tone="mahogany"
      title="Selected builds, and the thinking behind them."
      className="pb-16 md:pb-20"
      bleed
    >
      {pinned ? <PinnedStrip /> : <SwipeStrip />}
    </Section>
  );
}

function PinnedStrip() {
  const outer = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  // Each project gets a whole screen's width, so only one is ever in view:
  // the next one is entirely off to the right until you scroll.
  const [slideW, setSlideW] = useState(0);
  const [active, setActive] = useState(0);
  const dist = slideW * (featured.length - 1);

  useLayoutEffect(() => {
    const measure = () => {
      if (stage.current) setSlideW(stage.current.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] });
  // A short hold at each end: the first project settles before it slides,
  // and the last one stays put for a moment before the section scrolls on.
  const HOLD = 0.12;
  const slide = useTransform(scrollYProgress, [HOLD, 1 - HOLD], [0, 1], { clamp: true });
  const x = useTransform(slide, (v) => -v * dist);
  useMotionValueEvent(slide, 'change', (v) => {
    const i = Math.round(v * (featured.length - 1));
    setActive((prev) => (prev === i ? prev : i));
  });

  return (
    <div
      ref={outer}
      className="relative"
      style={{ height: `calc(100svh + ${Math.round(dist / (1 - HOLD * 2))}px)` }}
    >
      <div
        ref={stage}
        className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden"
      >
        <m.div className="flex w-max items-center" style={{ x }}>
          {featured.map((p, i) => (
            <div
              key={p.slug}
              className="flex shrink-0 justify-center px-[var(--spacing-gutter)]"
              style={{ width: slideW || '100vw' }}
            >
              <ProjectCard
                project={p}
                n={i + 1}
                total={featured.length}
                className="w-full max-w-[74rem]"
              />
            </div>
          ))}
        </m.div>

        <div className="mx-auto mt-8 flex w-full max-w-[87.5rem] items-center gap-5 px-[var(--spacing-gutter)] text-secondary">
          <span className="font-mono text-sm tnum">
            <span className="text-fg">{pad(active + 1)}</span> / {pad(featured.length)}
          </span>
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[rgb(244_237_218_/_0.16)]">
            <m.span
              className="block h-full origin-left rounded-full bg-accent"
              style={{ scaleX: slide }}
            />
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.14em]">Scroll to slide →</span>
        </div>
      </div>
    </div>
  );
}

function SwipeStrip() {
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const onScroll = () => {
    const el = strip.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / (el.scrollWidth / featured.length));
    setActive(Math.min(featured.length - 1, Math.max(0, i)));
  };
  const go = (i: number) => {
    const el = strip.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 16, behavior: 'smooth' });
  };

  return (
    <div>
      <div
        ref={strip}
        onScroll={onScroll}
        className="swipe-strip flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--spacing-gutter)] pb-2"
      >
        {featured.map((p, i) => (
          <ProjectCard
            key={p.slug}
            project={p}
            n={i + 1}
            total={featured.length}
            className="w-[min(86vw,60rem)] shrink-0 snap-center"
            stacked
          />
        ))}
      </div>
      {featured.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2" aria-label="Choose a project">
          {featured.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${p.title}`}
              aria-current={active === i || undefined}
              className="grid h-11 w-11 place-items-center"
            >
              <span
                className={cn(
                  'block h-2.5 rounded-full bg-fg transition-[width,opacity] duration-300 ease-[var(--ease-out-expo)]',
                  active === i ? 'w-7 opacity-100' : 'w-2.5 opacity-40'
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  n,
  total,
  className,
  stacked = false,
}: {
  project: Project;
  n: number;
  total: number;
  className?: string;
  stacked?: boolean;
}) {
  const challenge = project.caseStudy?.challenges[0]?.challenge;
  const topMetric = project.metrics[0];
  const liveLink = project.links.find((l) => l.kind === 'live');
  const href = `/work/${project.slug}`;

  return (
    <article
      className={cn(
        'ground-ivory grid items-center gap-7 rounded-2xl p-4 shadow-[0_40px_80px_-30px_rgb(0_0_0_/_0.7)] md:p-6',
        !stacked && 'lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10 lg:p-8',
        className
      )}
    >
      {/* Visual: opens the case study; tilts toward the cursor; morphs into the
          case-study header on navigation (shared view-transition name). */}
      <Tilt className="min-w-0 rounded-lg">
        <RouterLink
          to={href}
          viewTransition
          tabIndex={-1}
          data-cursor="Open case"
          className="project-cover group/cover relative block overflow-hidden rounded-lg bg-[#0f1a14] p-2 md:p-2.5"
        >
          <div style={{ viewTransitionName: `cover-${project.slug}` }}>
            {project.cover ? (
              <Media
                src={project.cover.src}
                alt={project.cover.alt}
                aspectRatio={project.cover.aspectRatio ?? '4 / 3'}
                className="rounded-[4px]"
              />
            ) : (
              <ImagePlaceholder label={`IMG://${pad(n)}`} aspect="4 / 3" />
            )}
          </div>
        </RouterLink>
      </Tilt>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-fg px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-canvas">
            <span aria-hidden="true" className="ball h-2.5 w-2.5" />
            {project.category ?? project.kind}
          </span>
          {total > 1 && (
            <span className="font-mono text-xs text-muted tnum">
              {pad(n)} / {pad(total)}
            </span>
          )}
        </div>

        <h3 className="display mt-5 text-h2 leading-[0.9] text-fg">{project.title}</h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono text-xs text-secondary tnum">{project.year}</span>
          <StatusDot status={project.status} />
        </div>

        <p className="mt-5 max-w-[48ch] text-[1.0625rem] leading-[1.5] text-fg text-pretty md:text-lg">
          {project.tagline}
        </p>

        {challenge && (
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">Challenge</p>
            <p className="mt-1.5 max-w-[52ch] text-[0.9375rem] leading-relaxed text-secondary">
              {challenge}
            </p>
          </div>
        )}

        {topMetric && (
          <p className="mt-6 flex items-baseline gap-3 border-y border-hairline-strong py-3">
            <span className="display text-[3rem] leading-[0.8] text-fg tnum">
              {topMetric.value}
            </span>
            <span className="text-base font-semibold text-secondary">{topMetric.label}</span>
          </p>
        )}

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
          {project.stack.slice(0, 5).map((s) => (
            <li
              key={s}
              className="rounded-full border border-hairline-strong px-2.5 py-1 text-xs font-medium text-secondary"
            >
              {s}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Magnetic>
            <RouterLink
              to={href}
              viewTransition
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
      </div>
    </article>
  );
}
