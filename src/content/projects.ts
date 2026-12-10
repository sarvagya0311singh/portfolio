import type { Project } from '@/types/content';

export const projects: Project[] = [
  {
    slug: 'royal-fortune-slots',
    title: 'Royal Fortune Slots',
    category: 'Game Platform · Full-Stack',
    tagline:
      'A server-authoritative slot-game platform built step by step: a WebGL browser game, a real-time server, serverless maths, Postgres, Docker, Railway and AWS Lambda.',
    year: '2026',
    kind: 'game',
    status: 'live',
    role: 'Product owner, technical lead and release manager. I set every product rule, ruled on every open design question, broke every step on purpose before it counted, and performed every release.',
    stack: [
      'TypeScript',
      'PixiJS v8',
      'Node.js',
      'WebSocket',
      'PostgreSQL 17',
      'AWS Lambda',
      'Docker',
      'Railway',
      'Vite',
      'pnpm workspaces',
      'Python (Pillow, NumPy)',
    ],
    metrics: [
      {
        value: '0',
        label: 'taps to recover from a live redeploy',
        note: 'graceful shutdown, auto-reconnect and round-id recovery, proven in production',
      },
      { value: '~114', label: 'automated tests', note: 'across 5 packages' },
      { value: '5', label: 'production releases', note: 'each verified live' },
    ],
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
        'A personal learning project, not a commercial product. Virtual coins only: no real money and no gambling payments of any kind.',
      linkNote:
        "Hosted on Railway's free tier, so the first visit after a quiet period can take a few seconds to wake. The source is in a private repository and is available on request.",
      duration: '2 Sep – 10 Dec 2026 (~14 weeks), phase 1',
      team: '1 human lead + AI: a Claude chat as architect, Claude Code as implementer',
      labels: { problem: 'The core idea', approach: 'Engineering discipline' },
      stats: [
        { value: '69', label: 'numbered build steps' },
        { value: '111', label: 'commits' },
        { value: '~14', label: 'weeks' },
        { value: '~37,800', label: 'lines of TypeScript' },
        { value: '~2,900', label: 'lines of Python asset tooling' },
        { value: '~1,000', label: 'recorded design decisions' },
        { value: '2,200', label: 'line architecture document' },
        { value: '8', label: 'database migrations (PostgreSQL 17)' },
        { value: '~114', label: 'automated tests across 5 packages' },
        { value: '3 + 1', label: 'deployed services + serverless function' },
        { value: '5', label: 'production releases, each verified live' },
        { value: '50', label: 'paylines · 5 × 3 reels · 10 symbols · 1 wild' },
      ],
      context:
        'Royal Fortune Slots is an online slot-game platform with its first slot, Synth Run. Players get a lobby, a shared top bar with balance, level and XP, a profile and settings, and a full 5 × 3, 50-line video slot, all running against a real server, a Postgres database and slot maths on AWS Lambda. I built it with AI as my engineering team and myself as the human lead: one Claude chat acted as the architect (design reviews, written build briefs, independent verification of each step against the real repository) and Claude Code was the implementer. Painted art was generated with ChatGPT from prompts written with Claude; the UI chrome was drawn procedurally in Python.',
      problem:
        'The goal was not "make a slot machine work". The rule I set was that I must understand why every file exists, what it does now and what it will do later. So the project was built in 69 small numbered steps, one step per session, each one documented, and each one run and deliberately broken by me before it counted. "Delivering a working slot machine in one go" was written down as an explicit failure condition.',
      approach: [
        'Every step has its own written record: what was built, one line per new file, every change explained, and what to run and try to break.',
        'An append-only decision log holds about 1,000 decisions, each with its reason. A reversed decision keeps the old line and adds the reversal, so the history of *why* survives.',
        'A 2,200-line ARCHITECTURE.md owns the contracts, state machines, services and build order; an ERRATA file records every place the architecture overrules the original design brief.',
        'Every check must be proven able to fail before it is trusted: never compare a thing to itself.',
        'Every failure is classified: product defect, Windows, AWS, Railway environment, or harness fault.',
        'Golden hashes for the spin output and the maths files guarantee that no step changes the maths by accident.',
      ],
      architecture: {
        summary:
          'The browser talks to a Node platform service over WebSocket and HTTP. The platform owns players, sessions, the wallet and the ledger in Postgres, and calls a stateless slot service on AWS Lambda, the only code that holds the game’s maths and RNG, over signed HTTPS.',
        flow: {
          nodes: [
            { id: 'client', label: 'Browser client', detail: 'Vite, PixiJS v8 (WebGL) reels, DOM lobby, top bar and popups', host: 'nginx on Railway' },
            { id: 'platform', label: 'Platform service', detail: 'Node, WebSocket, players, sessions, wallet, ledger', host: 'Railway' },
            { id: 'db', label: 'PostgreSQL 17', detail: '8 versioned migrations', host: 'Railway private network' },
            { id: 'slot', label: 'Slot service', detail: 'Reel strips, paytable, paylines, RNG, evaluation. Stateless, no wallet', host: 'AWS Lambda · ap-southeast-2', row: 1, under: 'platform' },
          ],
          edges: [
            { from: 'client', to: 'platform', label: 'WebSocket + HTTP' },
            { from: 'platform', to: 'db', label: 'private network' },
            { from: 'platform', to: 'slot', label: 'signed HTTPS · SigV4, IAM-authenticated Function URL' },
          ],
        },
        notes: [
          'The server decides money. The client never scores a line and never keeps a balance of its own: the number it shows before a result is a prediction that every server message overwrites, and on a failed request it asks the server for the balance instead of reverting.',
          'Every spin carries a client-generated round id (an idempotency key), so a retried or reconnected spin is recovered instead of being paid twice.',
          'The presentation layer imports nothing from the maths: deleting every paytable import from the win-presentation code must break nothing.',
          'The platform signs every Lambda call with a hand-written SigV4 signer (no AWS SDK), tested against AWS’s published signing vectors; the IAM policy allows invocation only via the Function URL.',
          'Dependencies point inward only (games → packages → client core). A tier rule keeps the kernel game-agnostic, so a second slot plugs in without kernel changes.',
        ],
      },
      features: [
        {
          title: 'The game: Synth Run',
          items: [
            '5 × 3 video slot, 50 paylines, 10 symbols (4 picture, 5 card, 1 wild). The wild substitutes for every paying symbol, pays nothing on its own and never lands on reel 1, which guarantees exactly one reading per payline (enforced by a test).',
            'Exactly one scoring rule: a line is a run from reel 1 of one symbol (or wild), and pay = paytable[symbol][count] × total bet.',
            'Pre-rendered motion-blur symbols, staged stops, a STOP ("slam") button, hold-to-autoplay with a 600 ms hold sweep, turbo mode, and a bet ladder gated by player level.',
            'Win presentation shows all winning lines, then cycles line by line inside a platform-standard win frame.',
            'A hand-written spin state machine of about 60 lines, deliberately without XState. Illegal events are ignored, never thrown, and nothing outside the machine assigns state.',
          ],
        },
        {
          title: 'The platform',
          items: [
            'A lobby with a featured game, and a shared top bar (home, profile, balance, store, level and XP, settings) that is pixel-identical in the lobby and in every game.',
            'Anonymous players: a secret key in the browser and a public, never-reused player number. A profile panel with name editing and 8 avatars; deleting an account retires the player instead of erasing them, so rounds and the ledger stay intact.',
            'Levels and XP with a level-up popup; bet levels unlocked by level, predicted by the client and enforced by the server.',
            'A paytable with PAYS (every win in coins at your current bet), LINES (all 50 paylines as mini diagrams) and RULES, where the wild’s rules are generated from the server’s maths data so they can never be wrong.',
            'Zero-tap reconnect after a redeploy: graceful shutdown with a custom "server restarting" close code, automatic reconnect with backoff, and in-flight spin recovery by round id. Proven live during a production redeploy.',
            'Load before show: opening and per-slot covers with a byte-accurate progress bar; nothing appears until its art is downloaded, decoded and uploaded to the GPU. Proven with throttled-network frame captures.',
          ],
        },
        {
          title: 'UI and art pipeline',
          items: [
            'Every asset loads by manifest id, never by file path. Nothing stretches, no text is baked into art, and every coordinate lives in one layout file audited at load.',
            'A Python texture-atlas packer derives @1x from @2x art, motion-blur symbols and paytable thumbnails, byte-for-byte reproducibly.',
            'The "Dark glass" platform chrome (69 files, every button state) is drawn in code with signed-distance functions, so it regenerates identically on another machine.',
            'Painted art was generated with ChatGPT from prompts written with Claude and checked by a separate art-director chat; licence and source are recorded per asset in the manifest.',
          ],
        },
        {
          title: 'Deployment and operations',
          items: [
            'One multi-stage Dockerfile builds every service, chosen by a build argument; Docker Compose runs the full stack locally exactly as production builds it.',
            'Railway hosts the client, platform and Postgres with per-service watch paths, healthchecks, private networking and a 15-second draining window for graceful shutdown.',
            'The slot service runs on AWS Lambda behind an IAM-authenticated Function URL, invoked by a least-privilege user. A release check greps for access keys so secrets never enter the repository.',
            'All work happens on dev; main moves only by a fast-forward release. Every release has a written record: scope proof, gates, a production-identical image check, the merge and live checks.',
          ],
        },
        {
          title: 'Testing and QA',
          items: [
            '~114 automated tests with Node’s built-in test runner across contracts, the maths engine, platform, client and slot service.',
            'A maths validator for the game’s data files, plus golden hashes for the spin output and maths files on every step.',
            'Custom lint rules, including one for invisible control characters (born from two raw NUL bytes that once slipped into a source file) and one for the shared popup cover, plus ESLint and strict TypeScript.',
            'Compatibility proofs for every contract change (new client against old server and the reverse), and independent re-verification of each step against the real repository.',
          ],
        },
      ],
      gallery: [
        {
          src: '/projects/royal-fortune-slots/loading-cover.jpg',
          alt: 'The Synth Run loading cover: the game logo and a cat in VR goggles over a neon city, with a progress bar along the bottom.',
          caption: 'Per-slot loading cover with byte progress',
          source: 'live',
        },
        {
          src: '/projects/royal-fortune-slots/lobby.jpg',
          alt: 'The Royal Fortune Slots lobby: the shared top bar above a featured Synth Run tile marked Most Popular.',
          caption: 'Lobby with the shared top bar',
          source: 'live',
        },
        {
          src: '/projects/royal-fortune-slots/win-mockup.jpg',
          alt: 'Synth Run showing a three-of-a-kind win on the middle row with each winning symbol in a highlighted frame, and WIN 40,000 in the message bar.',
          caption: 'A win in its platform-standard win frames',
          source: 'mockup',
        },
        {
          src: '/projects/royal-fortune-slots/paytable-pays.jpg',
          alt: 'The paytable PAYS tab listing 3, 4 and 5-of-a-kind wins in coins at a total bet of 20,000.',
          caption: 'Paytable: PAYS at the current bet',
          source: 'live',
        },
        {
          src: '/projects/royal-fortune-slots/paytable-lines.jpg',
          alt: 'The paytable LINES tab drawing paylines 1 to 25 as mini 5 by 3 diagrams.',
          caption: 'Paytable: all 50 paylines as diagrams',
          source: 'live',
        },
        {
          src: '/projects/royal-fortune-slots/paytable-rules.jpg',
          alt: 'The paytable RULES tab explaining that the wild replaces every paying symbol, pays nothing on its own and appears only on reels 2 to 5.',
          caption: 'Paytable: rules generated from the maths data',
          source: 'live',
        },
        {
          src: '/projects/royal-fortune-slots/profile.jpg',
          alt: 'The profile panel with username, player id and level, an avatar chooser with 8 avatars, and a Delete Account button.',
          caption: 'Profile with the avatar chooser',
          source: 'live',
        },
        {
          src: '/projects/royal-fortune-slots/settings.jpg',
          alt: 'The settings popup with a single sound toggle, over the dimmed lobby.',
          caption: 'Settings on the shared dark cover',
          source: 'live',
        },
      ],
      process: {
        summary:
          'A modern, AI-assisted engineering workflow with a human lead: Claude as architect, Claude Code as implementer, and me owning the product rules, every design ruling, the verification and every release.',
        points: [
          'One step per session. Each step started from a written build brief and ended only after I had run it and worked through a written "try to break it" list on my own machine.',
          'A Claude chat acted as architect: design reviews, build briefs, and independent verification of every step against the real repository, recomputing values instead of trusting reports.',
          'Claude Code was the implementer, working inside the contracts and rules the architecture document set.',
          'I ruled on every open design question, and each ruling went into the decision log with its reason.',
        ],
      },
      challenges: [
        {
          title: 'The stuck spin',
          challenge:
            "A STOP pressed before the server's answer arrived made the game read the previous spin's reel row, freezing it in its STOPPING state.",
          resolution:
            'Reproduced with injected latency. The fix moved one line to where the answer is received, because the switch row is a fact about the answer, not about a schedule.',
        },
        {
          title: 'The boot sweep',
          challenge:
            'On Railway the new deployment boots while the old one still serves, so a start-up cleanup that released "orphaned" sockets was releasing live players’ sessions.',
          resolution:
            'Fixed with a process lease, then closed for good by graceful shutdown and automatic reconnect.',
        },
        {
          title: 'Zero-tap redeploys',
          challenge: 'A production redeploy should be invisible to someone mid-game.',
          resolution:
            'A custom close code, graceful shutdown, backoff reconnect and round-id recovery. Proven live: a production redeploy with the game open needed no tap.',
        },
        {
          title: 'Hand-written SigV4',
          challenge:
            'Signing requests to an IAM-protected Lambda Function URL without the AWS SDK. My own POST test vector failed until the content-length header was included.',
          resolution:
            'The signer was fixed and tested against AWS’s published vectors; the IAM policy also needed a separate lambda:InvokedViaFunctionUrl condition, caught by reading the docs and confirmed in production.',
        },
        {
          title: 'Cache mixing',
          challenge:
            'Unversioned sprite sheets could be cached separately from their frame data, so a returning browser might cut new frames from an old image.',
          resolution:
            'Measured, explained with RFC 9111 heuristics, fixed with revalidation headers (Cache-Control: no-cache), and proven live.',
        },
        {
          title: 'A deterministic art kit',
          challenge: '69 UI files and every button state had to stay consistent and reproducible.',
          resolution:
            'The platform chrome is drawn in code from one set of style numbers, so it regenerates pixel-for-pixel on another machine.',
        },
      ],
      outcome:
        'A live, server-authoritative slot platform: three deployed services and a serverless function, five production releases each verified live, and a production redeploy that a player in the middle of a game never notices. Just as important, every one of its 69 steps is documented and understood, with about 1,000 recorded decisions explaining why it is built the way it is.',
      notDone: [
        'The paytable numbers are deliberate placeholders: no RTP simulation has been run yet. That is phase 2, by design.',
        'No sound yet (the setting already exists, so the audio step will only read it).',
        'No sign-in beyond the anonymous player key, and the store button is a stub.',
        'Landscape web only: no mobile portrait layout yet.',
      ],
      roadmap: {
        summary:
          'Phase 2 adds a second slot built by a team of AI agents, plus real slot maths, with four human sign-off gates: game design document, maths freeze (RTP proven by simulation), playable build, and QA and release.',
        items: [
          'An agent team in Claude Code, each agent with a role file and its own folders; an ownership map and a gate script refuse any change outside an agent’s folders.',
          'Starting crew: project manager, product manager, mathematician, backend and frontend. QA, artist and devops join later.',
          'The mathematician’s first job: an RTP simulator checked against Synth Run’s real engine, giving the first game its first measured RTP.',
          'Shared capability packages extracted only once two real games exist to compare. Automation is phase 3.',
        ],
      },
      learnings: [],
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
        "Give the model the narrow job it is good at (writing) and keep the judgement — ranking and facts — in deterministic code.",
      ],
      teamSize: 1,
    },
  },
];
