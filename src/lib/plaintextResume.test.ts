import { describe, expect, it } from 'vitest';
import { buildPlainTextResume, type ResumeData } from './plaintextResume';

const data: ResumeData = {
  profile: {
    name: 'Sarvagya Singh',
    shortName: 'SS',
    role: 'Frontend-leaning Full Stack Engineer',
    seniority: 'Senior Member of Technical Staff',
    location: 'Noida, India',
    timezone: 'Asia/Kolkata',
    yearsExperience: 3,
    availability: 'selective',
    headline: 'H',
    subheadline: 'S',
    bioShort: 'Short bio.',
    bioLong: ['A'],
    email: 'test@example.com',
    phone: '+91-0000000000',
    socials: [{ label: 'LinkedIn', href: 'https://linkedin.com/in/x', handle: 'x' }],
    resumePdf: '/r.pdf',
    ogImage: '/og.png',
  },
  experience: [
    {
      company: 'Octro',
      title: 'SMTS',
      location: 'Noida',
      start: '2023-06',
      end: 'present',
      summary: 'Lead.',
      highlights: [{ text: 'Did a thing.' }],
      stack: ['React', 'Node.js'],
    },
  ],
  projects: [
    {
      slug: 'p',
      title: 'Project',
      tagline: 'Tagline.',
      year: '2025',
      kind: 'product',
      status: 'live',
      role: 'Builder',
      stack: ['Next.js'],
      metrics: [{ value: '+11%', label: 'revenue' }],
      links: [{ label: 'Live', href: 'https://x.dev', kind: 'live' }],
      featured: true,
    },
  ],
  skills: [{ name: 'Languages', items: [{ name: 'TypeScript' }] }],
  education: [
    { institution: 'NIT', degree: 'B.Tech', start: '2019', end: '2023', location: 'HP', score: 'CGPA 8.44' },
  ],
};

describe('buildPlainTextResume', () => {
  const out = buildPlainTextResume(data, new Date(2025, 5, 1));

  it('includes the header, contact and sections', () => {
    expect(out).toContain('SARVAGYA SINGH');
    expect(out).toContain('test@example.com');
    expect(out).toContain('SUMMARY');
    expect(out).toContain('EXPERIENCE');
    expect(out).toContain('PROJECTS');
    expect(out).toContain('SKILLS');
    expect(out).toContain('EDUCATION');
  });

  it('renders computed duration and metrics', () => {
    expect(out).toContain('(2 yr)');
    expect(out).toContain('Impact: +11% revenue');
  });

  it('is plain ASCII-ish with no box glyphs and ends with a newline', () => {
    expect(out).not.toMatch(/[│┌┐└┘─]/);
    expect(out.endsWith('\n')).toBe(true);
  });
});
