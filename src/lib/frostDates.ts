/**
 * Frost date approximations by USDA hardiness zone.
 * Used to compute zone-aware planting windows.
 */

export interface FrostDate {
  month: number;
  day: number;
  label: string;
}

/** Last frost date (spring) by base zone */
export const LAST_FROST_BY_ZONE: Record<number, FrostDate> = {
  3:  { month: 5, day: 15, label: 'May 15' },
  4:  { month: 5, day: 1,  label: 'May 1' },
  5:  { month: 4, day: 15, label: 'Apr 15' },
  6:  { month: 4, day: 1,  label: 'Apr 1' },
  7:  { month: 3, day: 15, label: 'Mar 15' },
  8:  { month: 3, day: 1,  label: 'Mar 1' },
  9:  { month: 2, day: 15, label: 'Feb 15' },
  10: { month: 1, day: 31, label: 'Jan 31' },
  11: { month: 1, day: 1,  label: 'Year-round' },
  12: { month: 1, day: 1,  label: 'Year-round' },
  13: { month: 1, day: 1,  label: 'Year-round' },
};

/** First frost date (fall) by base zone */
export const FIRST_FROST_BY_ZONE: Record<number, FrostDate> = {
  3:  { month: 9, day: 15, label: 'Sep 15' },
  4:  { month: 10, day: 1,  label: 'Oct 1' },
  5:  { month: 10, day: 15, label: 'Oct 15' },
  6:  { month: 11, day: 1,  label: 'Nov 1' },
  7:  { month: 11, day: 15, label: 'Nov 15' },
  8:  { month: 11, day: 15, label: 'Nov 15' },
  9:  { month: 12, day: 1,  label: 'Dec 1' },
  10: { month: 12, day: 15, label: 'Dec 15' },
  11: { month: 12, day: 31, label: 'Year-round' },
  12: { month: 12, day: 31, label: 'Year-round' },
  13: { month: 12, day: 31, label: 'Year-round' },
};

const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** General planting months for each season label (month index 0–11), used when no growing zone is known. */
export const SEASON_TO_MONTHS: Record<string, number[]> = {
  spring: [2, 3, 4],       // Mar, Apr, May
  'early spring': [1, 2],  // Feb, Mar
  'late spring': [3, 4],   // Apr, May
  summer: [5, 6, 7],       // Jun, Jul, Aug
  'early summer': [5, 6],  // Jun, Jul
  'late summer': [7, 8],   // Aug, Sep
  fall: [8, 9, 10],        // Sep, Oct, Nov
  'early fall': [8, 9],    // Sep, Oct
  winter: [11, 0, 1],      // Dec, Jan, Feb
  'year-round': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

/** First and last month index of a season's planting window in a zone; null when the zone has no frost estimate. */
function zoneSeasonRange(season: string, hardinessZone: number): [number, number] | 'all' | null {
  const baseZone = Math.floor(hardinessZone);
  const lastFrost = LAST_FROST_BY_ZONE[baseZone];
  const firstFrost = FIRST_FROST_BY_ZONE[baseZone];
  if (!lastFrost || !firstFrost) return null;
  if (baseZone >= 11) return 'all';
  const s = season.toLowerCase();
  if (s === 'spring') {
    const startMonth = lastFrost.month - 1;
    return [startMonth, Math.min(startMonth + 2, 11)];
  }
  if (s === 'fall') {
    const frostMonth = firstFrost.month - 1;
    return [Math.max(frostMonth - 3, 0), Math.max(frostMonth - 1, 0)];
  }
  if (s === 'summer') {
    const startMonth = Math.min((lastFrost.month - 1) + 2, 11);
    return [startMonth, Math.min(startMonth + 2, 8)]; // cap at Aug
  }
  if (s === 'winter') return [firstFrost.month - 1, 1]; // through Feb, across the new year
  return null;
}

/**
 * Get zone-aware planting month range for a given season.
 * Returns a human-readable string like "Mar–May" for Spring in Zone 8.
 */
export function getPlantingWindow(
  season: string,
  hardinessZone: number
): string {
  const range = zoneSeasonRange(season, hardinessZone);
  if (range === 'all') return 'Year-round';
  if (!range) return season;
  return `${MONTH_ABBR[range[0]]}–${MONTH_ABBR[range[1]]}`;
}

/**
 * Month indexes (0–11) in which one season's estimated planting window falls.
 * Uses the zone's frost-date estimate when there is one, otherwise general season months.
 */
export function plantingMonthsForSeason(season: string, hardinessZone: number | null): number[] {
  const s = season.toLowerCase().trim();
  if (s === 'year-round') return SEASON_TO_MONTHS['year-round'];
  const range = hardinessZone ? zoneSeasonRange(s, hardinessZone) : null;
  if (range === 'all') return SEASON_TO_MONTHS['year-round'];
  if (!range) return SEASON_TO_MONTHS[s] ?? [];
  const months: number[] = [];
  for (let m = range[0]; ; m = (m + 1) % 12) { months.push(m); if (m === range[1] || months.length === 12) break; }
  return months;
}

/**
 * True when the chosen month (1 = January … 12 = December) is inside one of the crop's
 * estimated planting windows. A crop with no listed season is never a confirmed match.
 */
export function cropFitsPlantingMonth(
  plantingSeasons: string[] | null,
  month: number,
  hardinessZone: number | null
): boolean {
  if (!plantingSeasons || plantingSeasons.length === 0) return false;
  return plantingSeasons.some(season => plantingMonthsForSeason(season, hardinessZone).includes(month - 1));
}

/** Estimated planting months as words, like "Mar–May · Aug–Oct"; general season months when no zone is known. */
export function plantingWindowText(plantingSeasons: string[] | null, hardinessZone: number | null): string {
  return [...new Set((plantingSeasons ?? []).map(season => {
    const months = plantingMonthsForSeason(season, hardinessZone);
    if (months.length === 12) return 'Year-round';
    if (!months.length) return season;
    return `${MONTH_ABBR[months[0]]}–${MONTH_ABBR[months[months.length - 1]]}`;
  }))].join(' · ');
}

/**
 * Get all planting windows for a crop's seasons in a given zone.
 * Returns array of { season, window } objects.
 */
export function getZoneAwarePlantingWindows(
  plantingSeasons: string[] | null,
  hardinessZone: number
): { season: string; window: string }[] {
  if (!plantingSeasons || plantingSeasons.length === 0) return [];
  return plantingSeasons.map(season => ({
    season,
    window: getPlantingWindow(season, hardinessZone),
  }));
}

/**
 * Check if a crop fits within a hardiness zone range.
 */
export function cropFitsZone(
  cropZoneMin: number | null,
  cropZoneMax: number | null,
  hardinessZone: number
): boolean {
  if (cropZoneMin == null || cropZoneMax == null) return true; // no data = assume compatible
  return hardinessZone >= cropZoneMin && hardinessZone <= cropZoneMax;
}
