// Build-time GitHub snapshot. Writes src/content/generated/github.json.
// NEVER fails the build: on any error it warns and exits 0, keeping the last
// committed snapshot in place. Commit the generated file so builds work offline.
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../src/content/generated/github.json');

const username = (
  process.env.GITHUB_USERNAME ||
  process.env.PUBLIC_GITHUB_USERNAME ||
  process.env.VITE_GITHUB_USERNAME ||
  ''
).trim();

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const warn = (msg) => console.warn(`[fetch-github] ${msg} — keeping existing snapshot.`);

async function gh(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

function daysFromEvents(events) {
  // Last 12 weeks (84 days) of push/commit-ish activity, aligned to whole weeks.
  const counts = new Map();
  for (const ev of events) {
    if (!ev?.created_at) continue;
    const day = ev.created_at.slice(0, 10);
    const weight = ev.type === 'PushEvent' ? (ev.payload?.commits?.length ?? 1) : 1;
    counts.set(day, (counts.get(day) ?? 0) + weight);
  }
  const days = [];
  const today = new Date();
  // Start 83 days ago, then walk forward day by day.
  const start = new Date(today);
  start.setDate(start.getDate() - 83);
  for (let i = 0; i < 84; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, count: counts.get(key) ?? 0 });
  }
  return days;
}

async function main() {
  if (!username) {
    warn('no GITHUB_USERNAME / VITE_GITHUB_USERNAME set');
    return;
  }
  try {
    const [user, repos, events] = await Promise.all([
      gh(`/users/${username}`),
      gh(`/users/${username}/repos?sort=pushed&per_page=6&type=owner`),
      gh(`/users/${username}/events/public?per_page=100`),
    ]);

    const snapshot = {
      fetchedAt: new Date().toISOString(),
      username,
      profile: {
        login: user.login,
        name: user.name ?? null,
        avatarUrl: user.avatar_url ?? null,
        htmlUrl: user.html_url,
        bio: user.bio ?? null,
        publicRepos: user.public_repos ?? 0,
      },
      repos: (Array.isArray(repos) ? repos : [])
        .filter((r) => !r.fork)
        .slice(0, 6)
        .map((r) => ({
          name: r.name,
          description: r.description ?? null,
          language: r.language ?? null,
          stars: r.stargazers_count ?? 0,
          url: r.html_url,
          pushedAt: r.pushed_at,
        })),
      days: daysFromEvents(Array.isArray(events) ? events : []),
      totalPublicRepos: user.public_repos ?? 0,
    };

    await mkdir(dirname(OUT), { recursive: true });
    await writeFile(OUT, JSON.stringify(snapshot, null, 2) + '\n');
    console.log(`[fetch-github] wrote snapshot for @${username} (${snapshot.repos.length} repos).`);
  } catch (err) {
    warn(String(err instanceof Error ? err.message : err));
  }
}

main().catch((err) => {
  warn(String(err instanceof Error ? err.message : err));
  process.exit(0);
});
