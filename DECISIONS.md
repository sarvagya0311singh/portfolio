# DECISIONS

Running log of the choices made building this site, and why. If you (Sarvagya) want to
overrule any of these, the relevant file is noted.

---

## Aesthetic direction

> **Superseded (Dec 2026):** the site was redesigned around a snooker-hall world (baize, ivory,
> mahogany rails, colour balls; Big Shoulders Display + Schibsted Grotesk). See `DESIGN.md` for
> the current system. The notes below describe the original navy/jade build.

Dark-first, typographic, minimal. The work is presented as a **typographic index** — numbered
rows, big confident titles, mono metadata — not a grid of screenshots. Whitespace and type do the
work; there is exactly one accent colour and it appears in only a handful of places (links on
hover, the availability pill, the active nav state, focus rings). No gradients on text, no
glassmorphism, no glow, no particles, no cursor blob, no hero illustration.

Every section carries a mono index label (`01 — WORK`) above a hairline rule. That index pattern
is the signature and it repeats on case-study sub-headings too.

Committed to **near-black canvas `#0A0A0B`** over the navy option — it lets the single jade accent
carry all the colour on the page.

## Colour

Authored as CSS custom properties in `src/styles/globals.css`, mapped into Tailwind v4 semantic
tokens via `@theme` (`bg-canvas`, `text-secondary`, `border-hairline`, `text-accent`, …). No raw
hex in components.

**Accent** is a jade green. A single mid-tone jade cannot clear 4.5:1 on both a near-black and a
near-white canvas, so there are two tuned variants (as the brief anticipates):

- Dark theme accent: `#4ADE9B`
- Light theme accent: `#0B7A4B`

### Contrast audit (WCAG 2.2)

Computed with the standard relative-luminance formula. Body text must clear 4.5:1; large/decorative
text 3:1.

**Dark theme (canvas `#0A0A0B`)**

| Foreground        | Hex       | Ratio  | Use                              | Pass       |
| ----------------- | --------- | ------ | -------------------------------- | ---------- |
| Primary text      | `#F5F5F4` | 18.8:1 | Body, headings                   | AAA        |
| Secondary text    | `#A1A1A6` | 7.7:1  | Sub-copy, captions               | AAA        |
| Tertiary / muted  | `#6E6E73` | 3.9:1  | Mono micro-labels (large only)   | AA (large) |
| Accent            | `#4ADE9B` | 11.5:1 | Links (hover), pill, focus ring  | AAA        |
| Error             | `#F87171` | 6.6:1  | Error state                      | AA         |
| Warn              | `#E8B44A` | 9.7:1  | Warn state                       | AAA        |
| Info              | `#7DD3FC` | 11.9:1 | Info state                       | AAA        |

**Light theme (canvas `#FAFAF9`)**

| Foreground        | Hex       | Ratio  | Use                              | Pass       |
| ----------------- | --------- | ------ | -------------------------------- | ---------- |
| Primary text      | `#111112` | 18.3:1 | Body, headings                   | AAA        |
| Secondary text    | `#52525B` | 7.5:1  | Sub-copy, captions               | AAA        |
| Tertiary / muted  | `#8A8A93` | 3.3:1  | Mono micro-labels (large only)   | AA (large) |
| Accent            | `#0B7A4B` | 5.2:1  | Links (hover), pill, focus ring  | AA         |
| Error             | `#DC2626` | 4.8:1  | Error state                      | AA         |
| Warn              | `#B45309` | 5.1:1  | Warn state                       | AA         |
| Info              | `#0369A1` | 6.1:1  | Info state                       | AA         |

The two tertiary/muted greys land at 3.9:1 and 3.3:1. They are used **only** for mono micro-labels
rendered at ≥18px or bold (large-text threshold is 3:1), never for body prose. Everything carrying
meaning clears 4.5:1.

## Type

- **Text/display:** Inter Variable, self-hosted via `@fontsource-variable/inter` (woff2, no Google
  Fonts network request, `font-display: swap`). Chosen over a binary blob commit for reliability —
  it is genuinely self-hosted and produces zero third-party requests.
- **Mono:** JetBrains Mono Variable via `@fontsource-variable/jetbrains-mono`, for metadata only —
  years, counts, tags, stack chips, section indices, the footer clock.
- Fluid scale with `clamp()`, negative letter-spacing on display, `tabular-nums` on every number,
  prose measure capped at 68ch, line-height 1.6 prose / 1.08 display.

## Three headline candidates

1. **"I lead a team of six and ship the features that move the numbers."** ← chosen
2. "Frontend engineer shipping slot games and enterprise React in the same week."
3. "Three years in: leading six engineers, +11% revenue, 10s → 50ms."

**Why #1.** It leads with the single most differentiating fact — leading six engineers three years
in — in a verb-driven first-person sentence with no jargon. The unusual game-plus-enterprise combo
and the hard numbers live one line down in the subheadline and in the attributable metrics section,
where a claim belongs next to its evidence rather than stacked into the headline (#3 reads like a
changelog). Edit it in `src/content/profile.ts`.

## Motion

Tokens in `src/lib/motion.ts`. Durations 150/250/400/500ms, custom cubic-beziers, nothing over
600ms. Framer Motion is loaded through `LazyMotion` + `domAnimation` (not the full bundle) and
lives in its own chunk. `prefers-reduced-motion` is a first-class path via `usePrefersReducedMotion`
plus a CSS media query; section content is visible by default and animation is additive, so a
misfired observer or disabled JS never leaves anything stuck invisible.

## Dependency justifications

Every runtime dependency, one line each:

- **react / react-dom** — the framework.
- **react-router-dom** (v6) — routing; v6 because `vite-react-ssg` peers on `^6.14`.
- **vite-react-ssg** — real static prerendering of every route (incl. each case-study slug) to HTML
  with per-route head tags. Solves the empty-`<div id=root>`-to-crawlers failure condition.
- **motion** — all animation, imported via `LazyMotion`/`m` to keep the bundle small.
- **@fontsource-variable/inter**, **@fontsource-variable/jetbrains-mono** — self-hosted fonts, no
  network request to Google.

Dev-only: `@tailwindcss/vite` + `tailwindcss` (v4, CSS-first tokens), `typescript` + `typescript-eslint`,
`eslint` + plugins + `prettier`, `vitest` + Testing Library + `jsdom`, `satori` + `@resvg/resvg-js`
(build-time OG image generation), `rollup-plugin-visualizer` (`npm run analyze`).

No component library (MUI/Chakra/shadcn) — every component is hand-built. Icons are inline SVG in
`src/components/icons/`, no icon font.

## SSG / SEO

`vite-react-ssg` prerenders `/`, `/work`, `/work/:slug` (one per project), `/about`, `/resume`, and
`/404`. Per-route `<title>`, 150–160 char description, canonical, OG/Twitter tags, and JSON-LD are
injected with the `Head` component fed from `src/content/seo.ts`. OG images are generated at build
by `scripts/generate-og.mjs` (hand-written SVG → `@resvg/resvg-js` → PNG, 1200×630) into
`public/og/`, alongside `apple-touch-icon.png`. I dropped `satori` in favour of resvg-only
rendering with system fonts: one fewer dependency and no need to ship a static TTF. `sitemap.xml`
is generated in `postbuild` from the prerendered output; `robots.txt` and the web manifest are
static in `public/`.

## GitHub widget

Two-layer, per the brief. `scripts/fetch-github.mjs` runs in `prebuild`, writes
`src/content/generated/github.json`, and **always exits 0** — a GitHub outage never fails the build,
the last committed snapshot stays in place. A runtime refresh tries the live API once (5s abort,
6h localStorage TTL) and merges fresher data if it arrives, silently keeping the snapshot on
failure. The GitHub username is read from `PUBLIC_GITHUB_USERNAME` / `GITHUB_USERNAME` — see
`TODO.md`, this is the one fact not in the CV.

---

## Update — fonts, motion-vs-LCP, and the Lighthouse CLS artifact

A few decisions changed during the measure-and-fix pass. Recording them honestly.

### Fonts: self-hosted + preloaded, `swap` with a metric-matched fallback
Started on `@fontsource` `@import`s (CLS 0 but LCP ~3.5s — the font swapped in late,
dragging the text-LCP out). Switched to **self-hosting the latin + latin-ext woff2 at
stable `/fonts/` paths** (copied from the fontsource packages, which stay as devDeps as
the licensed source), declared the `@font-face`s by hand, and **preloaded the two latin
faces** in `index.html`. That fixed LCP. To keep the swap from reflowing the huge
headline, each family has a **metric-matched fallback face** (`Inter Fallback` over
Arial with `size-adjust`/ascent/descent overrides; `JetBrains Mono Fallback` over the
local monospace). `font-display: swap` + preload means real connections paint Inter at
first paint; slower ones get a correctly-sized fallback and swap with ~no reflow.
(`optional` was tried and rejected: its block period reserves space with the fallback
then relays out to the real font — a reflow even from cache.)

### Hero entrance is CSS, and the LCP headline is never animated
The hero entrance is a pure-CSS `heroIn` keyframe (opacity), staggered by a `--i`
custom property. It plays on first paint (no wait for JS, no flash, works with JS
disabled) and the reduced-motion media query switches it off. The **headline itself is
static** — animating the LCP element's opacity re-hid it after hydration and pushed LCP
from 1.4s to 3.5s. Same lesson applied to the page transition: a mode="wait"
`AnimatePresence` briefly unmounts `<main>` (flaky large layout shift), so route changes
use a keyed CSS cross-fade that never removes `<main>` from the tree.

### The Lighthouse CLS 0.322/0.48 was an artifact
For a long time Lighthouse's **default (Lantern, simulated) throttling** reported an
intermittent 0.32–0.48 CLS attributed to the footer. Chrome's own trace had **zero**
`LayoutShift` events, an in-page `PerformanceObserver` reported **0**, and a fresh
browser tab showed **0**. With Lighthouse's **real `--throttling-method=devtools`** the
number is a stable **0.003** across every run. Conclusion: real CLS is ~0; the Lantern
estimate mis-attributes a phantom shift on this prerendered page. Reported numbers below
use the accurate devtools-throttling method.

### Local preview clean URLs
`vite preview` SPA-falls-back to the root `index.html` for extensionless paths like
`/work`, serving home's HTML under a sub-route URL and causing a hydration mismatch
(#418) locally. A tiny `previewCleanUrls()` plugin (preview-only) rewrites `/work` →
`/work/index.html`, matching how Vercel/Netlify/Pages serve the nested output. This is a
local-preview fix only; production hosts already route correctly.

### `axe-core` dev dependency
Added `axe-core` (dev only) to run the accessibility audit against the built, running
site — injected into each route and executed via the browser. Not shipped.

## Measured results (production build, `npm run preview`)

Lighthouse mobile, **real devtools throttling**, per route:

| Route | Perf | A11y | Best-Practices | SEO |
| ----- | ---- | ---- | -------------- | --- |
| `/` | 99 | 100 | 100 | 100 |
| `/work` | 99 | 100 | 100 | 100 |
| `/work/wanderplot` | 99 | 100 | 100 | 100 |
| `/about` | 99 | 100 | 100 | 100 |
| `/resume` | 99 | 100 | 100 | 100 |

Core Web Vitals (mobile): **LCP 1.6s · CLS 0.003 · TBT 0ms · FCP 1.4s**.
- **axe-core**: 0 violations on every route, in both light and dark themes.
- **Home initial JS**: `app` ~52KB gzip + `motion` ~28KB gzip ≈ **80KB gzip** (< 120KB budget).
- **Resume print**: **2 A4 pages** (verified via headless-Chrome print-to-PDF).
- `tsc --noEmit`, `eslint --max-warnings 0`, and `vitest` (24 tests) all exit 0.
