import { describe, expect, it } from 'vitest';
import { buildHeatmap, normalizeGitHub } from './github';

describe('normalizeGitHub', () => {
  it('normalizes a valid payload', () => {
    const data = normalizeGitHub({
      fetchedAt: '2026-08-22T00:00:00.000Z',
      username: 'octocat',
      profile: { login: 'octocat', name: 'The Octocat', htmlUrl: 'https://github.com/octocat', publicRepos: 8 },
      repos: [
        { name: 'repo-a', description: 'A', language: 'TypeScript', stars: 3, url: 'u', pushedAt: 'p' },
        { name: '', description: null, language: null, stars: 0, url: '', pushedAt: '' },
      ],
      days: [{ date: '2026-08-01', count: 2 }, { date: '', count: 9 }],
      totalPublicRepos: 8,
    });
    expect(data.username).toBe('octocat');
    expect(data.profile?.name).toBe('The Octocat');
    expect(data.repos).toHaveLength(1); // empty-name repo filtered
    expect(data.days).toHaveLength(1); // empty-date day filtered
    expect(data.totalPublicRepos).toBe(8);
  });

  it('survives a malformed payload without throwing', () => {
    expect(normalizeGitHub(null).repos).toEqual([]);
    expect(normalizeGitHub('nope').profile).toBeNull();
    expect(normalizeGitHub(42).days).toEqual([]);
    const partial = normalizeGitHub({ repos: 'not-an-array', profile: 5, days: {} });
    expect(partial.repos).toEqual([]);
    expect(partial.profile).toBeNull();
    expect(partial.days).toEqual([]);
    expect(partial.totalPublicRepos).toBe(0);
  });

  it('falls back totalPublicRepos to profile.publicRepos', () => {
    const data = normalizeGitHub({ profile: { login: 'x', htmlUrl: 'u', publicRepos: 5 } });
    expect(data.totalPublicRepos).toBe(5);
  });
});

describe('buildHeatmap', () => {
  it('groups into weeks and assigns levels 0-4', () => {
    const days = Array.from({ length: 14 }, (_, i) => ({ date: `d${i}`, count: i }));
    const { weeks, max, total } = buildHeatmap(days);
    expect(weeks).toHaveLength(2);
    expect(weeks[0]?.cells).toHaveLength(7);
    expect(max).toBe(13);
    expect(total).toBe(91);
    expect(weeks[0]?.cells[0]?.level).toBe(0); // count 0 -> level 0
    expect(weeks[1]?.cells[6]?.level).toBe(4); // max -> level 4
  });

  it('handles an empty set', () => {
    const { weeks, max, total } = buildHeatmap([]);
    expect(weeks).toEqual([]);
    expect(max).toBe(0);
    expect(total).toBe(0);
  });
});
