import type { Route } from './data';
import type { Lang } from './i18n';

/**
 * Get the current date as an ISO `YYYY-MM-DD` string.
 *
 * @returns The current date in `YYYY-MM-DD` ISO format.
 */
export function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Provides the default UI language code.
 *
 * @returns `'ja'` — the default UI language code
 */
export function defaultLang(): Lang {
  return 'ja';
}

/**
 * Convert arbitrary persisted data into a cleaned list of route records.
 *
 * Malformed entries are omitted. Each returned route is guaranteed to have a
 * `stations` array of numeric station ids; an optional `passing` array is
 * retained only when it contains one or more numeric ids that also appear in
 * the route's `stations`. Other properties from the original object are
 * preserved on kept routes.
 *
 * @param value - Raw persisted value (for example, from localStorage)
 * @returns A sanitized array of routes; entries that do not meet the shape
 *          requirements are dropped
 */
export function sanitizeRoutes(value: unknown): Route[] {
  if (!Array.isArray(value)) return [];
  const out: Route[] = [];
  for (const r of value) {
    if (!r || typeof r !== 'object') continue;
    const stations = (r as Route).stations;
    if (!Array.isArray(stations)) continue;
    if (!stations.every((s) => typeof s === 'number' && Number.isFinite(s))) continue;
    // `passing` is optional. Keep only ids that are also in `stations`;
    // anything malformed or empty: drop the field (treat as all-stop).
    const rawPassing = (r as Route).passing;
    let passing: number[] | undefined;
    if (Array.isArray(rawPassing)) {
      const stationSet = new Set(stations);
      const cleaned = rawPassing.filter(
        (s): s is number => typeof s === 'number' && Number.isFinite(s) && stationSet.has(s),
      );
      if (cleaned.length > 0) passing = cleaned;
    }
    out.push({ ...(r as Route), stations, passing });
  }
  return out;
}