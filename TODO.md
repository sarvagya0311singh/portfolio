# TODO(sarvagya)

Facts I did not have, or defaults I picked that you may want to change. Nothing here
blocks the site from running — it all has a sensible default or a graceful empty state.

## Facts I need from you

- [ ] **GitHub username / profile URL.** Not in the CV. Without it the "Live signals"
      section shows a quiet empty state and there is no GitHub link in Contact/footer.
      To wire it up: set `VITE_GITHUB_USERNAME` (and optionally `GITHUB_TOKEN` for a higher
      build-time rate limit), then add a GitHub entry to `profile.socials` in
      `src/content/profile.ts`. Re-run `npm run build` (or the prebuild) to snapshot it.
- [ ] **Deployment origin.** Canonical URLs, OG image URLs, JSON-LD and the sitemap use
      `VITE_SITE_URL`. It currently defaults to `https://sarvagya-singh.vercel.app`. Set the
      real origin (no trailing slash) before deploying, or link previews and canonicals will
      point at the wrong host. Edit the default in `src/content/seo.ts` too if you like.
- [ ] **Project years.** WanderPlot is marked `2026` (it's current and uses Next.js 16) and
      the three Octro projects `2024`. Confirm or correct in `src/content/projects.ts`.
- [ ] **WanderPlot repo link.** If the repo is public, add a `{ kind: 'repo' }` link in
      `projects.ts` — the case study and resume will pick it up automatically.
- [ ] **Availability.** Set to `selective` ("Open to select roles"). Change to `open` or
      `closed` in `src/content/profile.ts` → `availability`.

## Things that couldn't be fetched

- **LinkedIn** returned HTTP 999 (auth wall) and was not fetchable, so the bio and
  positioning are written from the CV, not scraped from LinkedIn. If your LinkedIn "About"
  says something you'd rather lead with, edit `bioLong`/`subheadline` in `profile.ts`.

## Optional enhancements (deliberately left out — no invented assets)

- [ ] **Project cover images / preview videos.** None were provided, so the work index and
      case studies use a typographic layout (no broken images, no grey boxes). If you want
      media, add a `cover: { src, alt, poster? }` to a project in `projects.ts`; the `Media`
      / `Video` components in `src/components/primitives/Media.tsx` already handle
      AVIF/WebP, lazy-loading, blur-up, reduced-motion and Save-Data.
- [ ] **Analytics.** A cookieless, off-by-default stub lives in `src/lib/analytics.ts`.
      Wire a real endpoint and set `VITE_ENABLE_ANALYTICS=true` only if you want it.
