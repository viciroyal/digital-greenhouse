import { deviceEntries, deviceRead } from './deviceGarden';
import { devicePlantedLoad } from './devicePlanted';
import { readSavedBedPlan, type SavedBedPlan } from '@/components/crop-oracle/savedBedPlan';

export interface TransferTarget {
  savePlan: (plan: SavedBedPlan) => Promise<unknown>;
  saveSpot: (key: string, draft: { planted: boolean; notes: string; photoPath: string | null; file?: File; plantedAt?: string | null }) => Promise<unknown>;
  saveFile: (file: Blob) => Promise<string>;
  write: (key: string, value: unknown) => Promise<unknown>;
}
/** Only call after the family explicitly chooses the device copy. Never delete that copy. */
export async function transferDeviceGarden(target: TransferTarget) {
  const saved = await deviceRead<{ plan: unknown }>('bed-plan');
  const plan = readSavedBedPlan(saved?.plan);
  if (!plan) throw new Error('Save a garden on this device first.');
  const entries = await deviceEntries();
  const replacements = new Map<string, string>();
  for (const [key, value] of entries) if (key.startsWith('journal-file:') && value instanceof Blob) replacements.set(key, await target.saveFile(value));
  const replace = (value: unknown): unknown => typeof value === 'string' ? replacements.get(value) ?? value : Array.isArray(value) ? value.map(replace)
    : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, v]) => [key, replace(v)])) : value;
  for (const [key, value] of entries) if (key.startsWith('tool:')) await target.write(key.slice(5), replace(value));
  await target.savePlan(plan);
  for (const record of await devicePlantedLoad()) await target.saveSpot(record.spot_key, { planted: record.planted, plantedAt: record.planted_at, notes: record.notes, photoPath: null,
    ...(record.photoBlob ? { file: new File([record.photoBlob], 'plant-photo', { type: record.photoBlob.type }) } : {}) });
}