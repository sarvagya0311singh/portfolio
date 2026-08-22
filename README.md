# Sarvagya Singh — Portfolio

A production-grade personal portfolio for a frontend-leaning full-stack engineer. Dark-first,
typographic, minimal. Every route is prerendered to real static HTML with its own metadata and
Open Graph image, and the whole site is usable with the keyboard, with JavaScript disabled, under
reduced-motion, at 320px, at 200% zoom, and in both light and dark themes.

**Stack:** Vite 6 · React 19 · TypeScript (strict) · Tailwind CSS v4 · Motion (Framer) ·
React Router 6 · `vite-react-ssg` for prerendering · Vitest.

## Run it

```bash
npm install
npm run dev        # dev server (SSR, matches production routing)
```

Production build and local preview:

```bash
npm run build      # prebuild fetches GitHub + generates OG images, then prerenders every route
npm run preview    # serves dist/ with clean-URL resolution at http://localhost:4173
```

Quality gates (all exit 0):

```bash
npm run typecheck  # tsc --noEmit, strict, zero errors
npm run lint       # eslint, zero warnings
npm test           # vitest, 24 unit tests
npm run analyze     # bundle visualizer -> dist/stats.html
```

## Where everything lives

All copy and data are typed and live in `src/content/` — **components contain no prose, titles, or
metrics**. The types are in `src/types/content.ts`.

| I want to… | Edit |
| --- | --- |
| Add or change a job | `src/content/experience.ts` (a `Role`) |
| Add or change a project / case study | `src/content/projects.ts` (a `Project`) |
| Edit the bio, headline, availability, socials | `src/content/profile.ts` |
| Change skills | `src/content/skills.ts` |
| Change education | `src/content/education.ts` |
| Edit the "how I work" copy or impact numbers | `src/content/approach.ts` |
| Change per-route titles / descriptions / OG | `src/content/seo.ts` |

### Add a project (example)

Append a `Project` to the array in `src/content/projects.ts`. `caseStudy` is optional — omit it and
the row still renders (summary, stack, metrics, links) and the case-study page shows a graceful
fallback. Set `featured: true` to surface it on the home index. To add a cover image or preview
video, add `cover: { src, alt, poster? }`; the `Media`/`Video` primitives already handle
AVIF/WebP, lazy-loading, blur-up, reduced-motion and Save-Data. New slugs are prerendered
automatically (see `getStaticPaths` in `src/routes.tsx`).

## Swap the resume PDF

Replace `public/resume/Sarvagya-Singh-Frontend-Engineer-2026.pdf` and update `profile.resumePdf` in
`src/content/profile.ts` to the new filename (keep it versioned). The `/resume` route is a real,
print-optimized web page — `/resume?print=1` previews the print layout on screen, "Print" opens the
dialog, and "Copy as plain text" produces an ATS-friendly text version generated from the same data.
Print output is tuned to **two A4 pages**.

## GitHub activity widget

Two layers so a static site never gets rate-limited:

1. **Build time** — `scripts/fetch-github.mjs` runs in `prebuild`, snapshots your profile, top repos
   and recent activity into `src/content/generated/github.json`, and **always exits 0** (a GitHub
   outage never fails the build). Commit the generated file so builds work offline.
2. **Runtime** — the widget tries the live API once on mount (5s timeout, 6-hour `localStorage`
   cache) and merges fresher data if it arrives; on any failure it keeps the snapshot silently.

Configure your username (it is the one fact not in the CV — see `TODO.md`):

```bash
# .env  (copy from .env.example)
VITE_GITHUB_USERNAME=your-handle
GITHUB_TOKEN=optional_pat_for_higher_build_rate_limit
```

Without it, the widget shows a quiet empty state and the rest of the site is unaffected.

## Deploy

Every route is prerendered to a nested `index.html` (`/work/index.html`, …), so clean URLs work on
all three hosts without host-specific rewrites. Set `VITE_SITE_URL` to your real origin (no trailing
slash) so canonical URLs, OG image URLs and the sitemap are correct.

- **Vercel** — zero config; `vercel.json` sets `cleanUrls`, the build command, and asset caching.
- **Netlify** — `netlify.toml` sets the build command, publish dir and asset caching. Unknown paths
  serve `404.html` with a real 404 status (no SPA catch-all needed).
- **GitHub Pages** — `.github/workflows/deploy-pages.yml` builds and deploys. For a *project* site
  served from `username.github.io/<repo>/`, set the repo variable `VITE_BASE=/<repo>/`; for a *user*
  site leave it unset. `.nojekyll` is included.

## Measured results

Lighthouse mobile (real devtools throttling), every route: **Performance 99 · Accessibility 100 ·
Best-Practices 100 · SEO 100**. Core Web Vitals: **LCP 1.6s · CLS 0.003 · TBT 0ms**. `axe-core`
reports **0 violations** on every route in both themes. Home initial JS ≈ **80KB gzip**. See
`DECISIONS.md` for the full breakdown and the reasoning behind the trickier calls (fonts, motion vs
LCP, the Lighthouse CLS artifact). Facts still needed from you are in `TODO.md`.
