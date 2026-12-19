/** Simple care jobs for the saved garden's planted spots. Pure, so the rules can be tested. */
export interface CareSpot { key: string; plantId: string }
export interface CareRecord { spot_key: string; planted: boolean; planted_at: string | null }
export interface CarePlant { name: string; harvestDays: number | null }
export interface CareJob { id: string; icon: string; title: string; help: string }

export const DEFAULT_CARE_ZONE = 8;
/** The gardener's chosen growing zone, or Zone 8 with `chosen: false` when none is saved. */
export function careZone(saved: number | null | undefined) {
  return typeof saved === 'number' && saved >= 1 && saved <= 14 ? { zone: saved, chosen: true } : { zone: DEFAULT_CARE_ZONE, chosen: false };
}

const DAY = 24 * 60 * 60 * 1000;
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function careJobs(spots: CareSpot[], records: CareRecord[], plants: Map<string, CarePlant>, today: Date): CareJob[] {
  const jobs: CareJob[] = [];
  const plantedAt = new Map(records.filter(r => r.planted).map(r => [r.spot_key, r.planted_at] as const));
  const waiting = spots.filter(spot => !plantedAt.has(spot.key)).length;
  if (waiting > 0) jobs.push({ id: 'plant', icon: '🌱', title: `Plant ${count(waiting, 'more spot')}`, help: 'Tick each spot in Planted plants after you plant it.' });
  for (const plantId of [...new Set(spots.map(spot => spot.plantId))]) {
    const mine = spots.filter(spot => spot.plantId === plantId && plantedAt.has(spot.key));
    if (!mine.length) continue;
    const plant = plants.get(plantId) ?? { name: 'your plant', harvestDays: null };
    jobs.push({ id: `water-${plantId}`, icon: '💧', title: `Check the soil for ${plant.name}`, help: `Touch the soil at your ${count(mine.length, 'planted spot')}. If it feels dry, water gently with a grown-up.` });
    const dates = mine.map(spot => plantedAt.get(spot.key)).filter((d): d is string => !!d).map(d => new Date(d).getTime()).filter(Number.isFinite);
    if (!plant.harvestDays || dates.length < mine.length) jobs.push({ id: `check-date-${plantId}`, icon: '📅', title: `Check when ${plant.name} may be ready`, help: 'A planting date or harvest time is missing. Check the packet and your notes with a grown-up; do not guess.' });
    if (plant.harvestDays && dates.length) {
      const left = Math.ceil(plant.harvestDays - (today.getTime() - Math.min(...dates)) / DAY);
      jobs.push(left <= 0
        ? { id: `pick-${plantId}`, icon: '🧺', title: `${plant.name} may be ready to pick`, help: 'Ask a grown-up to check before you pick. This is an estimate.' }
        : { id: `wait-${plantId}`, icon: '⏳', title: `${plant.name} may be ready in about ${count(left, 'day')}`, help: 'Keep looking after it. This is an estimate.' });
    }
  }
  return jobs;
}
