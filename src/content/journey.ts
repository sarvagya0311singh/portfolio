/**
 * My Journey — a dynamic timeline. Add an entry to this array and the section
 * renders it, renumbers everything (NN / total), recomputes the span, and grows
 * the connector automatically. Nothing about the layout is hardcoded to a count.
 *
 * Order oldest → newest. `end: 'present'` marks a current, ongoing entry.
 */
export type JourneyKind = 'EDU' | 'WORK' | 'CERT';

export interface JourneyEntry {
  kind: JourneyKind;
  /** ISO "YYYY" or "YYYY-MM". */
  start: string;
  end: string | 'present';
  title: string;
  org: string;
  location?: string;
  detail?: string;
}

export const journeyIntro =
  'My path has been a steady move from building interfaces to owning the systems and the people behind them. I like understanding how things work a layer below where I need to — and I learn fastest by shipping, breaking, and refining real things. Right now I lead a small team, build AI-first, and keep sharpening the same instinct: own the architecture, delegate the rest, review everything.';

export const journey: JourneyEntry[] = [
  {
    kind: 'EDU',
    start: '2019',
    end: '2023',
    title: 'B.Tech, Computer Science & Engineering',
    org: 'National Institute of Technology, Hamirpur',
    location: 'Himachal Pradesh',
    detail: 'CGPA 8.44 over the four-year programme.',
  },
  {
    kind: 'WORK',
    start: '2023-06',
    end: 'present',
    title: 'Senior Member of Technical Staff · Team Lead',
    org: 'Octro Inc.',
    location: 'Noida',
    detail:
      'Lead six engineers across slots, app and back office; own the LTS app module; work AI-first.',
  },
  // Add the next role, degree, or certification here and the timeline extends itself.
];
