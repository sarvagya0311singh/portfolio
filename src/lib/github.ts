/**
 * GitHub data types, a defensive normalizer (unit-tested against valid and
 * malformed payloads), and an optional runtime client. The build-time snapshot in
 * src/content/generated/github.json is the source of truth; the runtime client is
 * a best-effort refresh that silently keeps the snapshot on any failure.
 */

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string | null;
  htmlUrl: string;
  bio: string | null;
  publicRepos: number;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  pushedAt: string;
}

export interface HeatCell {
  date: string;
  count: number;
}

export interface GitHubData {
  fetchedAt: string;
  username: string | null;
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
  days: HeatCell[];
  totalPublicRepos: number;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const strOrNull = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const num = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

export const EMPTY_GITHUB: GitHubData = {
  fetchedAt: '',
  username: null,
  profile: null,
  repos: [],
  days: [],
  totalPublicRepos: 0,
};

/** Coerce an unknown payload (JSON snapshot or malformed input) into GitHubData. */
export function normalizeGitHub(raw: unknown): GitHubData {
  if (!isRecord(raw)) return { ...EMPTY_GITHUB };

  const profileRaw = raw.profile;
  const profile: GitHubProfile | null = isRecord(profileRaw)
    ? {
        login: str(profileRaw.login),
        name: strOrNull(profileRaw.name),
        avatarUrl: strOrNull(profileRaw.avatarUrl),
        htmlUrl: str(profileRaw.htmlUrl),
        bio: strOrNull(profileRaw.bio),
        publicRepos: num(profileRaw.publicRepos),
      }
    : null;

  const repos: GitHubRepo[] = Array.isArray(raw.repos)
    ? raw.repos
        .filter(isRecord)
        .map((r) => ({
          name: str(r.name),
          description: strOrNull(r.description),
          language: strOrNull(r.language),
          stars: num(r.stars),
          url: str(r.url),
          pushedAt: str(r.pushedAt),
        }))
        .filter((r) => r.name.length > 0)
    : [];

  const days: HeatCell[] = Array.isArray(raw.days)
    ? raw.days
        .filter(isRecord)
        .map((d) => ({ date: str(d.date), count: num(d.count) }))
        .filter((d) => d.date.length > 0)
    : [];

  return {
    fetchedAt: str(raw.fetchedAt),
    username: strOrNull(raw.username),
    profile,
    repos,
    days,
    totalPublicRepos: num(raw.totalPublicRepos, profile?.publicRepos ?? 0),
  };
}

export interface HeatWeek {
  cells: (HeatCell & { level: 0 | 1 | 2 | 3 | 4 })[];
}

/** Group daily cells into weeks of 7 with a 0–4 intensity level per cell. */
export function buildHeatmap(days: HeatCell[]): { weeks: HeatWeek[]; max: number; total: number } {
  const max = days.reduce((m, d) => Math.max(m, d.count), 0);
  const total = days.reduce((s, d) => s + d.count, 0);
  const level = (count: number): 0 | 1 | 2 | 3 | 4 => {
    if (count <= 0) return 0;
    if (max <= 0) return 0;
    const ratio = count / max;
    if (ratio > 0.75) return 4;
    if (ratio > 0.5) return 3;
    if (ratio > 0.25) return 2;
    return 1;
  };
  const weeks: HeatWeek[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push({
      cells: days.slice(i, i + 7).map((d) => ({ ...d, level: level(d.count) })),
    });
  }
  return { weeks, max, total };
}

/** Best-effort live fetch. Throws on any failure; callers keep the snapshot. */
export async function fetchLiveGitHub(username: string, signal?: AbortSignal): Promise<GitHubData> {
  const headers = { Accept: 'application/vnd.github+json' };
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${username}`, { headers, signal }),
    fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=6`, {
      headers,
      signal,
    }),
  ]);
  if (!userRes.ok || !reposRes.ok) throw new Error('github: non-ok response');
  const user = (await userRes.json()) as Record<string, unknown>;
  const reposJson = (await reposRes.json()) as Record<string, unknown>[];

  return normalizeGitHub({
    fetchedAt: new Date().toISOString(),
    username,
    profile: {
      login: user.login,
      name: user.name,
      avatarUrl: user.avatar_url,
      htmlUrl: user.html_url,
      bio: user.bio,
      publicRepos: user.public_repos,
    },
    repos: reposJson.map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      url: r.html_url,
      pushedAt: r.pushed_at,
    })),
    days: [],
    totalPublicRepos: user.public_repos,
  });
}
