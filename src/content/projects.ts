import type { Project } from '@/types/content';

export const projects: Project[] = [
  {
    slug: 'royal-fortune-slots',
    title: 'Royal Fortune Slots',
    category: 'Game Platform · Full-Stack',
    tagline:
      'An online slot-game platform where the server decides every result: a WebGL browser game, a real-time Node server, Postgres, and the game maths on AWS Lambda.',
    year: '2026',
    kind: 'game',
    status: 'live',
    role: 'Product owner, technical lead and release manager, working with AI as the engineering team.',
    stack: ['TypeScript', 'PixiJS', 'Node.js', 'WebSocket', 'PostgreSQL', 'AWS Lambda', 'Docker'],
    metrics: [],
    links: [
      {
        label: 'Live demo',
        href: 'https://client-production-d98bf824.up.railway.app/',
        kind: 'live',
      },
    ],
    featured: true,
    cover: {
      src: '/projects/royal-fortune-slots/game.jpg',
      aspectRatio: '59 / 40',
      alt: 'Synth Run, the first slot on Royal Fortune Slots: a 5 × 3 neon synthwave reel set with the shared top bar showing the coin balance, store and level.',
    },
    caseStudy: {
      notice:
        'A personal learning project. Virtual coins only: no real money and no gambling payments of any kind.',
      linkNote:
        'The live demo may take a few seconds to wake on the first visit. The source is private and available on request.',
      team: 'Me as the lead, with Claude as architect and Claude Code as implementer',
      context:
        'Royal Fortune Slots is an online slot platform with its first game, Synth Run: a neon 5 × 3 video slot with a lobby, levels, a profile and a full paytable. I built it as the product owner and technical lead, with AI as my engineering team: one Claude chat as the architect who reviewed designs and verified every step, and Claude Code as the implementer.',
      problem:
        'Making a slot machine spin is easy. Building one the way a real studio would is not: the server has to own the money, a dropped connection must never pay a spin twice, and a redeploy should not interrupt a player mid-game. I also set myself a rule: I had to understand why every file exists, so the platform was built in small steps that I ran and deliberately tried to break before moving on.',
      approach: [
        'Made the server the single source of truth. The browser never scores a line or keeps its own balance; every number it shows is replaced by the server’s answer.',
        'Put the game maths in a stateless service on AWS Lambda, called by the platform over signed requests, so the RNG and paytable never reach the client.',
        'Gave every spin a client-generated round id, so a retried or reconnected spin is recovered instead of being paid twice.',
        'Built the game screen in PixiJS (WebGL) and kept the platform game-agnostic, so a second slot can plug in without touching the core.',
        'Recorded every design decision with its reason, and proved each automated check could fail before trusting it.',
      ],
      architecture: {
        summary:
          'The browser talks to a Node platform service over WebSocket. The platform owns players, sessions and the wallet in Postgres, and asks a stateless slot service on AWS Lambda for each spin’s result.',
        flow: {
          nodes: [
            {
              id: 'client',
              label: 'Browser',
              detail: 'PixiJS game screen, lobby and popups',
              host: 'Railway',
            },
            {
              id: 'platform',
              label: 'Platform',
              detail: 'Players, sessions, wallet, ledger',
              host: 'Node on Railway',
            },
            {
              id: 'db',
              label: 'PostgreSQL',
              detail: 'Players, rounds and the ledger',
              host: 'Railway',
            },
            {
              id: 'slot',
              label: 'Slot service',
              detail: 'Reels, paytable, RNG and win evaluation. Holds no wallet',
              host: 'AWS Lambda',
              row: 1,
              under: 'platform',
            },
          ],
          edges: [
            { from: 'client', to: 'platform', label: 'WebSocket' },
            { from: 'platform', to: 'db', label: 'private network' },
            { from: 'platform', to: 'slot', label: 'signed HTTPS (SigV4)' },
          ],
        },
        notes: [
          'The server decides money; the client only predicts and is always corrected.',
          'Requests to Lambda are signed with a hand-written SigV4 signer, and the function only accepts signed calls.',
          'One Dockerfile builds every service, and the whole stack runs locally exactly as it does in production.',
        ],
      },
      gallery: [
        {
          src: '/projects/royal-fortune-slots/loading-cover.jpg',
          alt: 'The Synth Run loading cover: the game logo and a cat in VR goggles over a neon city, with a progress bar along the bottom.',
          caption: 'Loading cover',
          source: 'live',
        },
        {
          src: '/projects/royal-fortune-slots/win-mockup.jpg',
          alt: 'Synth Run showing a three-of-a-kind win on the middle row with each winning symbol in a highlighted frame, and WIN 40,000 in the message bar.',
          caption: 'A winning line',
          source: 'mockup',
        },
        {
          src: '/projects/royal-fortune-slots/paytable-pays.jpg',
          alt: 'The paytable listing 3, 4 and 5-of-a-kind wins in coins at the current bet.',
          caption: 'Paytable at the current bet',
          source: 'live',
        },
      ],
      challenges: [
        {
          title: 'The stuck spin',
          challenge:
            "Pressing STOP before the server's answer arrived made the game read the previous spin's reels and freeze.",
          resolution:
            'Reproduced it with injected latency and moved one line, so the reels are read from the answer itself, not from a timer.',
        },
        {
          title: 'Invisible redeploys',
          challenge: 'A production redeploy should not interrupt someone in the middle of a game.',
          resolution:
            'The server shuts down gracefully with its own close code; the client reconnects on its own and recovers any spin in flight. Proven live with the game open.',
        },
        {
          title: 'Signing without the SDK',
          challenge:
            'Calling an IAM-protected Lambda without the AWS SDK meant signing every request by hand.',
          resolution:
            'Wrote a SigV4 signer and tested it against AWS’s published examples; my own test failed until the content-length header was signed too.',
        },
        {
          title: 'Old art, new frames',
          challenge:
            'A returning browser could cut new animation frames out of an old, cached sprite sheet.',
          resolution: 'Traced it to HTTP caching rules and fixed it with revalidation headers.',
        },
      ],
      outcome:
        'A live, server-authoritative slot platform that survives reconnects and redeploys without the player noticing, and a codebase where every part has a written reason for being there.',
      learnings: [
        'Let the server own anything that matters. A client that only predicts is easy to correct; a client that decides is hard to trust.',
        'A check that has never failed proves nothing. Make it fail once on purpose before relying on it.',
        'AI can write the code, but the rules, the decisions and the testing still need a lead who understands every piece.',
      ],
    },
  },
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
        'Give the model the narrow job it is good at (writing) and keep the judgement — ranking and facts — in deterministic code.',
      ],
      teamSize: 1,
    },
  },
];
