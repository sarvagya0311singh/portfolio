import { useEffect, useMemo, useState } from 'react';
import snapshot from '@/content/generated/github.json';
import { buildHeatmap, fetchLiveGitHub, normalizeGitHub, type GitHubData } from '@/lib/github';
import { relativeTime, formatShortDate } from '@/lib/format';
import { safeStorage } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/cn';

const CACHE_KEY = 'sarvagya:gh-cache';
const TTL_MS = 6 * 60 * 60 * 1000;

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  'C++': '#f34b7d',
  Go: '#00ADD8',
  Rust: '#dea584',
};

const runtimeUsername = (import.meta.env.VITE_GITHUB_USERNAME ?? '').trim() || null;

export function GitHubActivity() {
  const base = useMemo(() => normalizeGitHub(snapshot), []);
  const [data, setData] = useState<GitHubData>(base);
  const [loading, setLoading] = useState(false);

  const username = data.username ?? runtimeUsername;

  // Optional runtime refresh: try live once, 5s abort, 6h localStorage cache.
  useEffect(() => {
    if (!username) return;

    const cached = safeStorage.get(CACHE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as { at: number; data: unknown };
        if (Date.now() - parsed.at < TTL_MS) {
          setData((prev) => mergeFresher(prev, normalizeGitHub(parsed.data)));
          return;
        }
      } catch {
        /* ignore bad cache */
      }
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    if (base.repos.length === 0) setLoading(true);

    fetchLiveGitHub(username, controller.signal)
      .then((live) => {
        setData((prev) => mergeFresher(prev, live));
        safeStorage.set(CACHE_KEY, JSON.stringify({ at: Date.now(), data: live }));
      })
      .catch(() => undefined) // keep snapshot silently
      .finally(() => {
        clearTimeout(timeout);
        setLoading(false);
      });

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [username, base.repos.length]);

  const { weeks, total } = useMemo(() => buildHeatmap(data.days), [data.days]);
  const hasRepos = data.repos.length > 0;

  // Empty: nothing configured or fetched. Quiet, never a spinner forever.
  if (!username && !hasRepos && !loading) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface/40 p-8 text-sm text-muted">
        Nothing to show right now. Live GitHub activity appears here once the profile is connected.
      </div>
    );
  }

  if (loading && !hasRepos) return <GitHubSkeleton />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-secondary">
          {data.totalPublicRepos > 0
            ? `${data.totalPublicRepos} public repositories`
            : 'Recent activity'}
        </p>
        {data.fetchedAt && (
          <p className="font-mono text-xs text-muted">
            as of {relativeTime(data.fetchedAt) || formatShortDate(data.fetchedAt)}
          </p>
        )}
      </div>

      {weeks.length > 0 && (
        <div className="space-y-3">
          <div
            className="flex gap-[3px] overflow-x-auto pb-1"
            role="img"
            aria-label={`${total} contributions in the last weeks`}
          >
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.cells.map((cell) => (
                  <span
                    key={cell.date}
                    title={`${cell.count} on ${cell.date}`}
                    aria-label={`${cell.count} contributions on ${cell.date}`}
                    className={cn('h-[11px] w-[11px] rounded-[2px]', LEVEL_BG[cell.level])}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[0.6875rem] text-muted">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((l) => (
              <span key={l} className={cn('h-[11px] w-[11px] rounded-[2px]', LEVEL_BG[l])} />
            ))}
            <span>More</span>
          </div>
        </div>
      )}

      {hasRepos && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {data.repos.slice(0, 6).map((repo) => (
            <li key={repo.name}>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block h-full rounded-xl border border-hairline bg-surface/40 p-4 transition-colors hover:border-accent"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-sm text-fg group-hover:text-accent">
                    {repo.name}
                  </span>
                  {repo.stars > 0 && (
                    <span className="shrink-0 font-mono text-xs text-muted tnum">
                      ★ {repo.stars}
                    </span>
                  )}
                </div>
                {repo.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-secondary">{repo.description}</p>
                )}
                <div className="mt-3 flex items-center gap-3 font-mono text-xs text-muted">
                  {repo.language && (
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: LANG_COLORS[repo.language] ?? 'currentColor' }}
                      />
                      {repo.language}
                    </span>
                  )}
                  {repo.pushedAt && <span className="tnum">{relativeTime(repo.pushedAt)}</span>}
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const LEVEL_BG: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-elevated',
  1: 'bg-[color-mix(in_srgb,var(--accent)_30%,var(--elevated))]',
  2: 'bg-[color-mix(in_srgb,var(--accent)_55%,var(--elevated))]',
  3: 'bg-[color-mix(in_srgb,var(--accent)_80%,var(--elevated))]',
  4: 'bg-accent',
};

function mergeFresher(prev: GitHubData, next: GitHubData): GitHubData {
  // Prefer the fresher payload, but never lose the heatmap if the live call lacks it.
  return {
    ...next,
    days: next.days.length > 0 ? next.days : prev.days,
    totalPublicRepos: next.totalPublicRepos || prev.totalPublicRepos,
  };
}

function GitHubSkeleton() {
  return (
    <div className="space-y-8" aria-hidden="true">
      <div className="h-4 w-40 rounded bg-elevated" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl border border-hairline bg-surface/40" />
        ))}
      </div>
      <span className="sr-only">Loading recent GitHub activity…</span>
    </div>
  );
}
