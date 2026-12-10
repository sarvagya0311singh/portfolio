/**
 * Content model. Every fact on the site is typed here and lives in src/content/*.
 * Components render this data — they never contain prose, a title, or a metric.
 */

export type Availability = 'open' | 'selective' | 'closed';

export interface Social {
  label: string;
  href: string;
  handle: string;
}

export interface Profile {
  name: string;
  shortName: string;
  role: string; // the positioning line under the name, e.g. "Full Stack Engineer × Game Developer"
  coordinates: string; // geographic stamp for the hero, e.g. "28.5355° N · 77.3910° E"
  timezoneLabel: string; // human timezone label, e.g. "IST · UTC+5:30"
  seniority: string;
  location: string;
  timezone: string;
  yearsExperience: number;
  availability: Availability;
  headline: string;
  subheadline: string;
  bioShort: string;
  bioLong: string[];
  connectLine: string; // one-line invitation shown in the Contact / Let's Connect section
  email: string;
  phone?: string;
  socials: Social[];
  resumePdf: string;
  ogImage: string;
}

export interface Metric {
  value: string;
  label: string;
  note?: string;
}

export interface Highlight {
  text: string;
  metric?: Metric;
  tags?: string[];
}

export interface Role {
  company: string;
  team?: string;
  title: string;
  location: string;
  /** ISO year-month, e.g. "2023-06" */
  start: string;
  end: string | 'present';
  summary: string;
  highlights: Highlight[];
  stack: string[];
  logo?: string;
}

export type ProjectKind = 'product' | 'internal' | 'game' | 'experiment' | 'oss';
export type ProjectStatus = 'live' | 'wip' | 'archived' | 'private';
export type LinkKind = 'live' | 'repo' | 'writeup' | 'demo';

export interface ProjectLink {
  label: string;
  href: string;
  kind: LinkKind;
}

export interface Cover {
  src: string;
  alt: string;
  poster?: string;
  /** CSS aspect-ratio of the image, e.g. "59 / 40"; defaults per layout when omitted. */
  aspectRatio?: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  detail: string;
  /** Where it runs, e.g. "Railway" or "AWS Lambda · ap-southeast-2". */
  host?: string;
  /** Main row (0) or hanging below a main-row node (1). */
  row?: 0 | 1;
  /** For row-1 nodes: the main-row node it hangs under. */
  under?: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  /** Live capture from the running product, or a mockup composed from real assets. */
  source: 'live' | 'mockup';
}

export interface CaseStudy {
  context: string;
  problem: string;
  approach: string[];
  architecture?: {
    summary: string;
    diagram?: string;
    /** A small system diagram, rendered as boxes and labelled connectors. */
    flow?: { nodes: DiagramNode[]; edges: DiagramEdge[] };
    notes: string[];
  };
  challenges: { title?: string; challenge: string; resolution: string }[];
  outcome: string;
  learnings: string[];
  duration?: string;
  teamSize?: number;
  /** Free-text team description, shown instead of teamSize when set. */
  team?: string;
  /** Section titles that differ from the defaults (Context, Problem, Approach). */
  labels?: Partial<Record<'context' | 'problem' | 'approach', string>>;
  /** A short, prominent disclaimer shown in the header (e.g. "virtual coins only"). */
  notice?: string;
  /** Small print under the header links (hosting caveats, source availability). */
  linkNote?: string;
  /** The full numbers strip shown under the cover; replaces the header metrics. */
  stats?: Metric[];
  /** Feature groups, e.g. "The game", "The platform". */
  features?: { title: string; items: string[] }[];
  gallery?: GalleryImage[];
  /** How the work was run: process, tooling, who did what. */
  process?: { summary: string; points: string[] };
  /** What is honestly not done yet. */
  notDone?: string[];
  roadmap?: { summary: string; items: string[] };
}

export interface Project {
  slug: string;
  title: string;
  /** Short mono category shown above the title, e.g. "AI Product", "Design System". */
  category?: string;
  tagline: string;
  year: string;
  kind: ProjectKind;
  status: ProjectStatus;
  role: string;
  stack: string[];
  metrics: Metric[];
  links: ProjectLink[];
  cover?: Cover;
  featured: boolean;
  confidential?: boolean;
  caseStudy?: CaseStudy;
}

export type SkillLevel = 'core' | 'working' | 'familiar';

export interface SkillGroup {
  name: string;
  items: { name: string; level?: SkillLevel }[];
}

export interface Education {
  institution: string;
  degree: string;
  start: string;
  end: string;
  location: string;
  score?: string;
  notes?: string[];
}

export interface Principle {
  title: string;
  body: string;
}

export interface SeoMeta {
  title: string;
  description: string;
  path: string;
  ogImage: string;
}
