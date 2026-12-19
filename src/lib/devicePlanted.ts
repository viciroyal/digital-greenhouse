import { allSavedSpots, type PlacesPlan, PHOTO_TYPES, MAX_PHOTO_BYTES } from '../../supabase/functions/garden-bed-settings/plantedSpots';
import { readSavedBedPlan } from '@/components/crop-oracle/savedBedPlan';
import { deviceRead, deviceUpdate } from './deviceGarden';
import type { PlantedRecord, SpotDraft } from '@/hooks/usePlantedSpots';

export type DevicePlantedRecord = PlantedRecord & { photoBlob?: Blob };
export function validatePlantPhoto(file: Blob) {
  if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_BYTES) throw new Error('Choose a JPG, PNG, or WebP photo under 5 MB.');
}
export async function devicePlantedLoad(): Promise<DevicePlantedRecord[]> {
  const saved = await deviceRead<{ plan: unknown }>('bed-plan');
  const plan = readSavedBedPlan(saved?.plan);
  const keys = new Set(plan ? allSavedSpots(plan as PlacesPlan).map(s => s.key) : []);
  return (await deviceRead<DevicePlantedRecord[]>('planted-records') ?? []).filter(r => keys.has(r.spot_key));
}
export async function devicePlantedSave(spotKey: string, draft: SpotDraft) {
  const saved = await deviceRead<{ plan: unknown }>('bed-plan');
  const plan = readSavedBedPlan(saved?.plan);
  if (!plan || !allSavedSpots(plan as PlacesPlan).some(s => s.key === spotKey)) throw new Error('Save your marked spots before recording planting.');
  if (draft.notes.length > 2000) throw new Error('Keep your notes under 2,000 letters.');
  if (draft.file) validatePlantPhoto(draft.file);
  await deviceUpdate<DevicePlantedRecord[]>('planted-records', current => {
    const records = current ?? [];
    const old = records.find(r => r.spot_key === spotKey);
    const photoBlob = draft.file ?? (draft.photoPath ? old?.photoBlob : undefined);
    const record: DevicePlantedRecord = { spot_key: spotKey, planted: draft.planted, planted_at: draft.planted ? old?.planted_at ?? new Date().toISOString() : null,
      notes: draft.notes, photo_path: photoBlob ? `device:${spotKey}` : null, photoUrl: null, ...(photoBlob ? { photoBlob } : {}) };
    return [...records.filter(r => r.spot_key !== spotKey), record];
  });
}