import type { Metric, Principle } from '@/types/content';

/** Home §03 — impact numbers, each attributable via its note. */
export const impactMetrics: Metric[] = [
  { value: '+11%', label: 'overall revenue', note: 'Intelligent Lobby, LTS' },
  { value: '+16%', label: 'user engagement', note: 'Intelligent Lobby, LTS' },
  { value: '50%', label: 'faster support response', note: 'Octro back office' },
  { value: '6', label: 'engineers mentored', note: 'slots · app · back office' },
];

/** Home §06 — how I work / AI-first, prose. */
export const aiWorkflow: string[] = [
  "I work AI-first, and I'm specific about what that means. I use Claude for end-to-end feature builds and for chasing down bugs and ANRs, and on WanderPlot I used it across architecture, backend and frontend.",
  'What I do not delegate is judgement: the data model, the caching strategy, the boundaries between services. Every line of generated code is reviewed to the same standard as code I write by hand — AI-first sped up delivery on LTS and WanderPlot precisely because the review step never moved. The result is more of my time on the decisions that are expensive to get wrong, and less on the ones that are not.',
];

export const principles: Principle[] = [
  {
    title: 'Own the architecture',
    body: "I make the structural decisions myself — data shape, boundaries, caching. That's the part that's expensive to get wrong.",
  },
  {
    title: 'Delegate the boilerplate',
    body: 'Claude writes the scaffolding, the repetitive components, the first pass. It is fast, and it frees me for the decisions that matter.',
  },
  {
    title: 'Review everything',
    body: 'Generated code gets read line by line and held to the same bar as anything I write. AI-first is a workflow, not an excuse.',
  },
];
