import type { Project } from '@/types/content';

export const projects: Project[] = [
  {
    slug: 'wanderplot',
    title: 'WanderPlot',
    category: 'AI Product',
    tagline: 'An AI trip planner for India that stays cheap and fast under an LLM.',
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
      { value: '10s → 50ms', label: 'repeat itinerary load', note: 'MongoDB TTL cache' },
      { value: '1', label: 'Gemini call per plan', note: 'Redis single-flight coalescing' },
    ],
    links: [{ label: 'Live site', href: 'https://wanderplot-opal.vercel.app/', kind: 'live' }],
    featured: true,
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
          challenge: 'Repeat itineraries were regenerating from scratch — slow and expensive.',
          resolution:
            'A MongoDB TTL cache on the normalized request dropped repeat load from about ten seconds to under fifty milliseconds.',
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
        'Repeat itinerary load went from roughly ten seconds to under fifty milliseconds, and Gemini costs dropped materially because most traffic never reaches the model. Every suggestion is a real place, and finished plans are shareable by link.',
      learnings: [
        "The cheapest LLM call is the one you don't make — caching and coalescing did more for cost and latency than any prompt tuning.",
        "Give the model the narrow job it is good at (writing) and keep the judgement — ranking and facts — in deterministic code.",
      ],
      teamSize: 1,
    },
  },
  {
    slug: 'octro-back-office',
    title: 'Octro Back Office',
    category: 'Enterprise React',
    tagline: 'Making a high-traffic internal tool fast enough to change how support works.',
    year: '2024',
    kind: 'internal',
    status: 'private',
    role: 'Frontend lead on the React and Redux back office.',
    stack: ['React', 'Redux Toolkit', 'Bootstrap', 'Node.js', 'Express', 'MongoDB'],
    metrics: [
      { value: '30%', label: 'less manual intervention' },
      { value: '50%', label: 'faster support response' },
    ],
    links: [],
    featured: true,
    caseStudy: {
      context:
        'The Octro back office is the internal control surface an operations and support team uses all day. It had grown into a heavy React and Redux app — slow enough that people had built habits around waiting for it.',
      problem:
        'Every slow interaction cost operator time and pushed work back onto support. The brief was blunt: make it responsive, and reduce how often a human has to step in.',
      approach: [
        'Profiled the real bottlenecks instead of guessing — an oversized Redux store, re-renders triggered by unrelated updates, and blocking data fetches.',
        'Restructured state with Redux Toolkit and Context so components subscribe to only the slice they need.',
        'Added API data-handling and validation layers so bad data fails cleanly instead of wedging the UI.',
        'Refactored legacy modules for load time and maintainability.',
      ],
      architecture: {
        summary:
          'A React + Redux Toolkit front end over Node/Express services and MongoDB, tuned for a single heavy internal workload rather than public traffic.',
        notes: [
          'Store normalized and selectors tightened so state updates stay local.',
          'Validation moved to the edge of the API layer so the UI never renders on bad data.',
        ],
      },
      challenges: [
        {
          challenge: 'Unrelated state changes re-rendered large parts of the tree.',
          resolution: 'Normalizing the store and tightening selectors kept updates local.',
        },
        {
          challenge: 'Manual steps were baked into slow workflows.',
          resolution: 'Streamlining the flows the data supported cut manual intervention by 30%.',
        },
      ],
      outcome:
        "The interface got responsive enough to change the team's habits: manual intervention dropped 30% and support response times were cut in half.",
      learnings: [
        "Performance work on internal tools pays back in people's time, not vanity metrics.",
        "Most React 'performance problems' are really state-shape problems.",
      ],
    },
  },
  {
    slug: 'react-design-system',
    title: 'Internal React Design System',
    category: 'Design System',
    tagline: 'A reusable component library so every internal app behaves like one product.',
    year: '2024',
    kind: 'internal',
    status: 'private',
    role: 'Designed and built the shared component library, and drove its adoption.',
    stack: ['React', 'TypeScript', 'Redux', 'Design tokens'],
    metrics: [],
    links: [],
    featured: true,
    caseStudy: {
      context:
        'Octro runs several internal web apps, built by different people at different times. Each had reinvented its buttons, tables, forms and modals, and they had drifted apart in look and behaviour.',
      problem:
        'New modules were slow to build because every team started from scratch, and the apps felt like different products. I wanted one set of components everyone could trust.',
      approach: [
        'Audited the existing apps for the components that actually recurred, and standardized their API and behaviour.',
        'Built a typed, reusable React component library with sensible defaults and accessible primitives.',
        'Documented usage so a new module composes existing parts instead of authoring new ones.',
        'Drove adoption through code review, so consistency held over time rather than eroding.',
      ],
      challenges: [
        {
          challenge: 'Every app had its own slightly-different button, table and modal.',
          resolution: 'Consolidated them into one library with a stable, typed API.',
        },
        {
          challenge: 'A shared library only helps if people actually use it.',
          resolution:
            'Made adoption part of code review and kept the defaults good enough to be the path of least resistance.',
        },
      ],
      outcome:
        "New internal modules now compose from a shared library instead of starting from scratch, and the apps hold a consistent look and behaviour. It is the piece of work I point to when someone asks what 'senior' looks like on a frontend team.",
      learnings: [
        'A design system is a social artifact as much as a technical one — adoption is the hard part.',
        'Good defaults beat documentation nobody reads.',
      ],
    },
  },
  {
    slug: 'lts-slots-intelligent-lobby',
    title: 'LTS Slots & Intelligent Lobby',
    category: 'Game · Live Ops',
    tagline: 'Slot and app modules for a live game, and a lobby that moved revenue.',
    year: '2024',
    kind: 'game',
    status: 'private',
    role: 'Own the app module; build slot and app modules; shipped the Intelligent Lobby.',
    stack: ['Cocos', 'JavaScript', 'Node.js', 'Redis', 'MongoDB'],
    metrics: [
      { value: '+11%', label: 'overall revenue', note: 'Intelligent Lobby' },
      { value: '+16%', label: 'user engagement', note: 'Intelligent Lobby' },
      { value: '+7%', label: 'in-game purchases', note: 'Intelligent Lobby' },
    ],
    links: [],
    featured: true,
    confidential: true,
    caseStudy: {
      context:
        'LTS is a live game with real players and real revenue. I own its app module and build slot and app features against a live economy, where every change ships to people already playing.',
      problem:
        "The lobby is the first thing a player sees and the funnel into everything else. A better lobby means more engagement and more purchases — but on a live game you can't experiment recklessly.",
      approach: [
        'Built and maintained slot and app modules in the Cocos engine and JavaScript, shipping on schedule against a live release train.',
        'Designed the Intelligent Lobby to surface the right content to the right player at the right moment.',
        'Backed it with Node.js modules processing high-volume operational data, MongoDB for persistence and Redis for caching and sessions.',
        'Measured the work against revenue and engagement, not clicks.',
      ],
      challenges: [
        {
          challenge: 'Shipping to a live game economy leaves no room for a bad release.',
          resolution:
            'Tight code review, staged rollout, and metrics watched against revenue and engagement.',
        },
      ],
      outcome:
        'The Intelligent Lobby lifted overall revenue by 11%, user engagement by 16% and in-game purchases by 7%.',
      learnings: [
        'Game development and enterprise React are more alike than they look — both are about latency, state, and not breaking the thing people are using right now.',
      ],
    },
  },
];
