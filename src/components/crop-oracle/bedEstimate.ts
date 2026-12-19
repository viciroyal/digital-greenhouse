export interface BedPlant {
  id: string;
  name: string;
  common_name?: string | null;
  spacing_inches?: string | null;
  growth_habit?: string | null;
  propagation_method?: string | null;
  library_note?: string | null;
}
export interface BedChoice { included: boolean; start: 'seeds' | 'starts' | ''; spacing: string }
export interface BedSettings { width: string; length: string; custom: boolean; choices: Record<string, BedChoice> }
export const emptyBed = (): BedSettings => ({ width: '', length: '', custom: false, choices: {} });
export const seedNotice = 'This counts one seed per planting spot. Some seeds do not sprout, and some packets tell you to sow more. Check the packet and choose extras with a grown-up.';

export function positiveNumber(text: string): number | null {
  if (!/^\s*(?:\d+(?:\.\d*)?|\.\d+)\s*$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function parseSpacing(text?: string | null): number | null {
  if (!text) return null;
  const match = text.trim().match(/^(\d+(?:\.\d+)?)(?:\s*[-–—]\s*(\d+(?:\.\d+)?))?\s*(?:"|″|inches|inch|in\.?)?$/i);
  if (!match) return null;
  return positiveNumber(String(Math.max(Number(match[1]), Number(match[2] || match[1]))));
}

export function needsOtherStarts(plant: BedPlant) {
  return /tree|fung|mushroom/i.test(plant.growth_habit || '') || /\b(cloves?|slips?|tubers?|rhizomes?|spawn|cuttings?)\b/i.test(`${plant.propagation_method || ''} ${plant.library_note || ''}`);
}

export function uniquePlants(plants: BedPlant[]) {
  return [...new Map(plants.map(p => [p.id, p])).values()];
}

export function reconcileBed(settings: BedSettings, plants: BedPlant[]): BedSettings {
  const choices = Object.fromEntries(uniquePlants(plants).map(plant => {
    const old = settings.choices[plant.id] || { included: true, start: '', spacing: '' };
    return [plant.id, { ...old, start: needsOtherStarts(plant) && old.start === 'seeds' ? '' : old.start }];
  }));
  return { ...settings, choices };
}

export function estimateBed(settings: BedSettings, plants: BedPlant[]) {
  const selected = uniquePlants(plants).filter(p => settings.choices[p.id]?.included !== false);
  const width = positiveNumber(settings.width), length = positiveNumber(settings.length);
  const validSize = width !== null && length !== null && Number.isFinite(width * 12) && Number.isFinite(length * 12);
  const stripWidth = validSize && selected.length ? width / selected.length : null;
  const rows = selected.map(plant => {
    const choice = settings.choices[plant.id];
    const override = choice?.spacing || '';
    const spacing = override ? positiveNumber(override) : parseSpacing(plant.spacing_inches);
    const raw = validSize && stripWidth !== null && spacing !== null
      ? Math.floor(stripWidth * 12 / spacing) * Math.floor(length * 12 / spacing) : null;
    const spots = raw !== null && Number.isSafeInteger(raw) ? raw : null;
    const start = choice?.start || '';
    const seeds = spots !== null && start === 'seeds' && !needsOtherStarts(plant) ? spots : null;
    return { plant, spacing, spots, start, seeds, stripWidth, length, override: !!override };
  });
  // Refuse unsafe totals rather than displaying rounded or infinite quantities.
  const rawSpots = rows.reduce((sum, row) => sum + (row.spots ?? 0), 0);
  const rawSeeds = rows.reduce((sum, row) => sum + (row.seeds ?? 0), 0);
  const rawStarts = rows.reduce((sum, row) => sum + (row.start === 'starts' ? row.spots ?? 0 : 0), 0);
  const totalsSafe = [rawSpots, rawSeeds, rawStarts].every(Number.isSafeInteger);
  const spotsTotal = totalsSafe ? rawSpots : 0;
  const seedsTotal = totalsSafe ? rawSeeds : 0;
  const startsTotal = totalsSafe ? rawStarts : 0;
  const spotsComplete = validSize && rows.length > 0 && rows.every(row => row.spots !== null) && totalsSafe;
  const seedsComplete = spotsComplete && rows.every(row => row.start !== '' && !(row.start === 'seeds' && needsOtherStarts(row.plant))) && Number.isSafeInteger(seedsTotal);
  return { validSize, rows, spotsTotal, seedsTotal, startsTotal, spotsComplete, seedsComplete };
}
export type BedEstimate = ReturnType<typeof estimateBed>;