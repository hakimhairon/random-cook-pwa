import type { LocalDateKey, ISOWeekKey } from './types';

/** Normalize text for case-insensitive matching (trim + lowercase). */
export function normalizeForMatch(value: string): string {
  return value.trim().toLowerCase();
}

/** Rewrite positions to contiguous zero-based integers, preserving order. */
export function normalizePositions<T extends { position: number }>(
  items: readonly T[],
): T[] {
  return [...items]
    .sort((a, b) => a.position - b.position)
    .map((item, index) => ({ ...item, position: index }));
}

/** Move an item up or down within an array, returning a new array. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  if (from < 0 || from >= items.length || to < 0 || to >= items.length) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return [...items];
  next.splice(to, 0, moved);
  return next;
}

/** Format a Date as a local YYYY-MM-DD key using the given date's local parts. */
export function toLocalDateKey(date: Date): LocalDateKey {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** ISO week key (YYYY-Www) using local time and ISO-8601 week rules. */
export function toIsoWeekKey(date: Date): ISOWeekKey {
  // Copy to avoid mutation; work at local midnight.
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  // ISO weekday: Monday = 1 ... Sunday = 7.
  const dayNum = d.getDay() === 0 ? 7 : d.getDay();
  // Nearest Thursday determines the ISO year.
  d.setDate(d.getDate() + 4 - dayNum);
  const isoYear = d.getFullYear();
  const yearStart = new Date(isoYear, 0, 1);
  const week = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return `${isoYear}-W${String(week).padStart(2, '0')}`;
}

/** Difference in whole local calendar days between two date keys (b - a). */
export function daysBetweenDateKeys(a: LocalDateKey, b: LocalDateKey): number {
  const [ay, am, ad] = a.split('-').map(Number) as [number, number, number];
  const [by, bm, bd] = b.split('-').map(Number) as [number, number, number];
  const aUtc = Date.UTC(ay, am - 1, ad);
  const bUtc = Date.UTC(by, bm - 1, bd);
  return Math.round((bUtc - aUtc) / 86400000);
}

/** Round to the nearest multiple of 50 (used by the level curve formula). */
export function roundToNearest50(value: number): number {
  return Math.round(value / 50) * 50;
}
