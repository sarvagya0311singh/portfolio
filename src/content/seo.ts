import type { SeoMeta } from '@/types/content';
import { profile } from './profile';
import { projects } from './projects';

/**
 * Absolute site origin, used for canonical + OG URLs. Set VITE_SITE_URL at build
 * time to the real deployment origin (no trailing slash). See TODO.md.
 */
// `||`, not `??`: an empty or bare "/" VITE_SITE_URL (as the Vercel project
// had) must still fall back to the real origin, or canonical/OG URLs break.
export const SITE_URL: string =
  (import.meta.env.VITE_SITE_URL || '').replace(/\/+$/, '') || 'https://sarvagyasingh.vercel.app';

export const absoluteUrl = (path: string): string =>
  `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

const base = {
  home: {
    title: `${profile.name} — Frontend Engineer`,
    description:
      'Sarvagya Singh, frontend-leaning full-stack engineer in Noida. I lead six developers at Octro, build React tooling and slot games, and ship revenue-moving features.',
    path: '/',
    ogImage: '/og/home.png',
  },
  work: {
    title: `Work — ${profile.name}`,
    description:
      'Selected work from Sarvagya Singh: WanderPlot, an internal React design system, a high-traffic back office, and live-game modules — with the engineering behind each.',
    path: '/work',
    ogImage: '/og/work.png',
  },
  about: {
    title: `About — ${profile.name}`,
    description:
      'About Sarvagya Singh — a frontend-leaning full-stack engineer and team lead at Octro. Career, skills, education, and how I work AI-first while owning the architecture.',
    path: '/about',
    ogImage: '/og/about.png',
  },
  resume: {
    title: `Resume — ${profile.name}`,
    description:
      'Web-native, print-ready resume for Sarvagya Singh: full-stack engineer and team lead. Experience, projects, skills and education, with a PDF download.',
    path: '/resume',
    ogImage: '/og/resume.png',
  },
  notFound: {
    title: `Not found — ${profile.name}`,
    description: 'That page took a wrong turn. Here are the roads back to the work and the resume.',
    path: '/404',
    ogImage: '/og/home.png',
  },
} satisfies Record<string, SeoMeta>;

export const seo = base;

export function caseStudySeo(slug: string): SeoMeta {
  const project = projects.find((p) => p.slug === slug);
  if (!project) return base.work;
  const top = project.metrics[0];
  const metricSuffix = top ? ` ${top.value} ${top.label}.` : '';
  const description =
    `${project.title}: ${project.tagline}${metricSuffix} A case study by ${profile.name}.`.slice(
      0,
      159
    );
  return {
    title: `${project.title} — ${profile.name}`,
    description,
    path: `/work/${project.slug}`,
    ogImage: `/og/${project.slug}.png`,
  };
}
