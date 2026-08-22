import { describe, expect, it } from 'vitest';
import { formatDuration, formatMonthYear, monthsBetween, relativeTime } from './format';

describe('monthsBetween', () => {
  it('counts whole months across years', () => {
    expect(monthsBetween('2023-06', '2025-08', new Date(2025, 7, 1))).toBe(26);
  });
  it('resolves "present" against now', () => {
    expect(monthsBetween('2023-06', 'present', new Date(2024, 5, 1))).toBe(12);
  });
  it('never returns negative', () => {
    expect(monthsBetween('2025-01', '2023-01')).toBe(0);
  });
});

describe('formatDuration', () => {
  it('formats years and months', () => {
    expect(formatDuration('2023-06', '2025-09', new Date(2025, 8, 1))).toBe('2 yr 3 mo');
  });
  it('drops a zero months part', () => {
    expect(formatDuration('2023-06', '2025-06', new Date(2025, 5, 1))).toBe('2 yr');
  });
  it('shows months only under a year', () => {
    expect(formatDuration('2024-01', '2024-06', new Date(2024, 5, 1))).toBe('5 mo');
  });
  it('never shows 0 mo', () => {
    expect(formatDuration('2024-06', '2024-06', new Date(2024, 5, 1))).toBe('1 mo');
  });
});

describe('formatMonthYear', () => {
  it('formats a year-month', () => {
    expect(formatMonthYear('2023-06')).toBe('Jun 2023');
  });
  it('handles present and year-only', () => {
    expect(formatMonthYear('present')).toBe('Present');
    expect(formatMonthYear('2019')).toBe('2019');
  });
});

describe('relativeTime', () => {
  const now = new Date('2026-08-22T12:00:00Z');
  it('formats days ago', () => {
    expect(relativeTime('2026-08-19T12:00:00Z', now)).toBe('3 days ago');
  });
  it('handles just-now-ish', () => {
    expect(relativeTime('2026-08-22T11:59:30Z', now)).toContain('second');
  });
  it('returns empty for invalid input', () => {
    expect(relativeTime('not-a-date', now)).toBe('');
  });
});
