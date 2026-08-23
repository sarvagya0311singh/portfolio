import type { Project } from '@/types/content';

export const projects: Project[] = [
  {
    slug: 'wanderplot',
    title: 'WanderPlot',
    category: 'AI · Full-Stack Web App',
    tagline:
      'An AI travel planner for India that turns your vibe, budget and month into a real, day-by-day itinerary — grounded in places that actually exist.',
    year: '2026',
    kind: 'product',
    status: 'live',
    role: 'Sole engineer — architecture, backend and frontend, AI-first.',
    stack: [
      'Next.js 16',
      'TypeScript',
      'MongoDB Atlas',
      'Redis',
      'Google Gemini',
      'Google OAuth',
      'Vercel',
    ],
    metrics: [
      {
        value: '0',
        label: 'hallucinated places',
        note: 'grounded in a curated, GeoNames-backed database',
      },
      { value: '1', label: 'Gemini call per plan', note: 'Redis single-flight coalescing' },
    ],
    links: [{ label: 'Live site', href: 'https://wanderplot-opal.vercel.app/', kind: 'live' }],
    featured: true,
    cover: {
      src: '/projects/wanderplot.jpg',
      alt: 'The WanderPlot landing page — "Plot your escape. Effortlessly." over a starry mountain scene.',
    },
    caseStudy: {
      context:
        'A personal product: an AI trip planner focused on India. The pitch is simple — give it your vibe, budget and travel month and get a detailed, grounded itinerary in seconds. The hard part was doing that without an LLM bill that scales with traffic, or a model that confidently invents restaurants.',
      problem:
        "LLM calls are slow and metered. A naive prompt-Gemini-on-every-request design is expensive, latency-bound, and prone to hallucinating places that don't exist. I needed itineraries that felt instant on repeat, cost close to nothing when cached, and never pointed a traveller at a hotel that isn't there.",
      approach: [
        'Split the work. A deterministic weighted scoring engine picks *where* to go — ranking destinations on season, budget, distance and experience with geospatial MongoDB queries — and Gemini only writes *how* to describe it. The model never makes the judgement calls it is bad at.',
        'Ground every suggestion in a curated destination database of real places (GeoNames-backed), so the model composes from a fixed set instead of inventing. No hallucinated restaurants, no fake locations.',
        'Cache aggressively with MongoDB TTL documents keyed on the normalized request, so an identical plan is served from storage instead of regenerated.',
        'Coalesce concurrent identical requests with a Redis single-flight lock — if ten people ask for the same plan at once, one generation runs and the rest wait on its result.',
        'Use a conversational gather-then-generate flow: collect enough constraints up front, then generate once, rather than round-tripping the model on every interaction.',
        'Authenticate with Google OAuth; share finished plans by link, viewable without an account.',
      ],
      architecture: {
        summary:
          'A Next.js app over MongoDB Atlas (data + TTL cache), Redis (coalescing + sessions), Google Gemini (generation) and Google OAuth (auth), built AI-first across the whole stack.',
        notes: [
          'A deterministic scoring engine over geospatial queries decides ranking; the LLM only generates prose.',
          'A MongoDB TTL cache keyed on the normalized request collapses repeat work to a lookup.',
          'Redis single-flight coalescing means N identical concurrent requests trigger exactly one Gemini call.',
          'Gather-then-generate keeps token usage to one generation per finished plan, not one per keystroke.',
        ],
      },
      challenges: [
        {
          challenge:
            "Anyone can prompt an LLM for a trip. The hard part is keeping it fast and cheap under real traffic — and stopping it from confidently sending someone to a hotel that doesn't exist.",
          resolution:
            "Split the work so the model only does what it's good at: a deterministic engine picks where to go, a cache serves repeat plans instantly, and Gemini just writes about real, pre-vetted places.",
        },
        {
          challenge: 'Traffic spikes fired duplicate Gemini calls for the same plan.',
          resolution:
            'Redis single-flight coalescing collapses concurrent duplicates into a single generation.',
        },
        {
          challenge: 'The model would happily invent plausible-sounding places.',
          resolution:
            'Constraining it to a curated, GeoNames-backed database made it compose from real places rather than source them.',
        },
      ],
      outcome:
        'Repeat plans come back instantly, Gemini costs stay low because most traffic never reaches the model, and every suggestion is a real place you can actually go — shareable by link.',
      learnings: [
        "The cheapest LLM call is the one you don't make — caching and coalescing did more for cost and latency than any prompt tuning.",
        "Give the model the narrow job it is good at (writing) and keep the judgement — ranking and facts — in deterministic code.",
      ],
      teamSize: 1,
    },
  },
];
