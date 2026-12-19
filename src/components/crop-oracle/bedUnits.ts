export type BedUnit = 'feet' | 'inches';

/** Saved sizes stay in feet; the unit picker changes entry/display only. */
export function bedSizeInFeet(value: string, unit: BedUnit) {
  if (value === '' || unit === 'feet') return value;
  const n = Number(value);
  return Number.isFinite(n) ? String(n / 12) : '';
}
export function displayBedSize(feet: string, unit: BedUnit) {
  if (feet === '' || unit === 'feet') return feet;
  const n = Number(feet) * 12;
  return Number.isFinite(n) ? String(Number(n.toFixed(10))) : '';
}