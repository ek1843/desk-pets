const ET_ZONE = 'America/New_York';

/** Returns the "YYYY-MM" key for the current month in the America/New_York
 * time zone. All voting is bucketed by this key so that a vote cast near
 * midnight is grouped by ET calendar month, not the visitor's local zone. */
export function currentVotingMonthKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ET_ZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '0000';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  return `${year}-${month}`;
}

/** Human label for a "YYYY-MM" key, e.g. "July - 2026". */
export function monthKeyToLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, 1));
  const monthName = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    timeZone: 'UTC',
  }).format(d);
  return `${monthName} - ${year}`;
}

/** Current month/year label for the Home page banner, e.g. "July 2026",
 * computed in the America/New_York time zone. */
export function currentMonthYearLabel(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: ET_ZONE,
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Formats an ISO instant as an America/New_York date/time string,
 * e.g. "Jul 19, 2026, 3:45 PM ET". */
export function formatEasternDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: ET_ZONE,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  return `${formatted} ET`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
