/**
 * Pure formatters. No side effects, `now` is always injectable so the output is
 * deterministic and unit-testable.
 */

/** Parse "YYYY" or "YYYY-MM" into a Date at the first of the month (local). */
function parseYm(value: string): Date {
  const [y, m] = value.split('-');
  const year = Number(y);
  const month = m ? Number(m) - 1 : 0;
  return new Date(year, Number.isFinite(month) ? month : 0, 1);
}

/** Whole months between two YYYY[-MM] points (end exclusive-of-partial). */
export function monthsBetween(startISO: string, endISO: string | 'present', now = new Date()): number {
  const start = parseYm(startISO);
  const end = endISO === 'present' ? now : parseYm(endISO);
  const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  return Math.max(0, months);
}

/**
 * Human duration between two ISO year-month points, e.g. "2 yr 3 mo".
 * A zero-length span reads as "1 mo" so a brand-new role never shows "0 mo".
 */
export function formatDuration(startISO: string, endISO: string | 'present', now = new Date()): string {
  const total = monthsBetween(startISO, endISO, now);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} yr`);
  if (months > 0) parts.push(`${months} mo`);
  if (parts.length === 0) parts.push('1 mo');
  return parts.join(' ');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2023-06" -> "Jun 2023"; "present" -> "Present"; "2019" -> "2019". */
export function formatMonthYear(value: string | 'present'): string {
  if (value === 'present') return 'Present';
  const [y, m] = value.split('-');
  if (!m) return y ?? value;
  const idx = Number(m) - 1;
  return `${MONTHS[idx] ?? ''} ${y}`.trim();
}

const DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: 'second' },
  { amount: 60, unit: 'minute' },
  { amount: 24, unit: 'hour' },
  { amount: 7, unit: 'day' },
  { amount: 4.34524, unit: 'week' },
  { amount: 12, unit: 'month' },
  { amount: Number.POSITIVE_INFINITY, unit: 'year' },
];

/**
 * Relative time like "3 days ago" / "in 2 hours". Computed against `now` so it is
 * never stale-looking. Falls back gracefully if Intl.RelativeTimeFormat is absent.
 */
export function relativeTime(dateISO: string | number | Date, now = new Date()): string {
  const then = new Date(dateISO);
  if (Number.isNaN(then.getTime())) return '';
  let seconds = (then.getTime() - now.getTime()) / 1000;
  const rtf =
    typeof Intl !== 'undefined' && 'RelativeTimeFormat' in Intl
      ? new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
      : null;
  if (!rtf) {
    const days = Math.round(Math.abs(seconds) / 86400);
    return days <= 0 ? 'today' : `${days} day${days === 1 ? '' : 's'} ago`;
  }
  for (const division of DIVISIONS) {
    if (Math.abs(seconds) < division.amount) {
      return rtf.format(Math.round(seconds), division.unit);
    }
    seconds /= division.amount;
  }
  return rtf.format(Math.round(seconds), 'year');
}

/** "2023-06" / ISO date -> "22 Aug 2026" style short date. */
export function formatShortDate(dateISO: string | number | Date): string {
  const d = new Date(dateISO);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
