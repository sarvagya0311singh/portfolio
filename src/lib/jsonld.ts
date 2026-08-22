import { profile } from '@/content/profile';
import { experience } from '@/content/experience';
import { education } from '@/content/education';
import { skills } from '@/content/skills';
import { SITE_URL, absoluteUrl } from '@/content/seo';
import type { Project } from '@/types/content';

/** schema.org Person for the home page. */
export function personJsonLd(): object {
  const current = experience[0];
  const school = education[0];
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.seniority,
    description: profile.bioShort,
    url: SITE_URL,
    email: `mailto:${profile.email}`,
    image: absoluteUrl(profile.ogImage),
    address: { '@type': 'PostalAddress', addressLocality: profile.location },
    ...(current
      ? { worksFor: { '@type': 'Organization', name: current.company } }
      : {}),
    ...(school
      ? { alumniOf: { '@type': 'CollegeOrUniversity', name: school.institution } }
      : {}),
    knowsAbout: skills.flatMap((g) => g.items.map((i) => i.name)),
    sameAs: profile.socials.map((s) => s.href),
  };
}

/** schema.org CreativeWork for a case study. */
export function creativeWorkJsonLd(project: Project): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    abstract: project.tagline,
    url: absoluteUrl(`/work/${project.slug}`),
    dateCreated: project.year,
    creator: { '@type': 'Person', name: profile.name, url: SITE_URL },
    keywords: project.stack.join(', '),
    ...(project.links.find((l) => l.kind === 'live')
      ? { sameAs: project.links.filter((l) => l.kind === 'live').map((l) => l.href) }
      : {}),
  };
}
