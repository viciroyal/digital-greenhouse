import { useMemo, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from '../../supabase/functions/garden-bed-settings/plantedSpots';
import { useGardenStorage } from './useGardenStorage';
import { devicePlantedLoad, devicePlantedSave, type DevicePlantedRecord } from '@/lib/devicePlanted';

export interface PlantedRecord { spot_key: string; planted: boolean; planted_at: string | null; notes: string; photo_path: string | null; photoUrl: string | null }
export interface SpotDraft { planted: boolean; notes: string; photoPath: string | null; file?: File; plantedAt?: string | null }
export function usePlantedSpots(cloudUserId: string | null, signature: string, enabled: boolean) {
  const storage = useGardenStorage(cloudUserId);
  const { owner, isLoaded, call } = storage;
  const client = useQueryClient();
  const key = ['planted-spots', owner, signature];
  const rawLoad = useQuery({ queryKey: key, queryFn: async () => storage.device ? devicePlantedLoad() : (await call({ action: 'planted-load' })).records as DevicePlantedRecord[], enabled: enabled && isLoaded, retry: false, staleTime: 0, refetchOnWindowFocus: true, refetchInterval: enabled && !storage.device ? 45 * 60 * 1000 : false });
  const records = useMemo(() => rawLoad.data?.map(r => ({ ...r, photoUrl: r.photoBlob ? URL.createObjectURL(r.photoBlob) : r.photoUrl })), [rawLoad.data]);
  useEffect(() => () => { records?.forEach(r => { if (r.photoBlob && r.photoUrl) URL.revokeObjectURL(r.photoUrl); }); }, [records]);
  const load = { ...rawLoad, data: records };
  const save = useMutation({
    mutationFn: async ({ spotKey, draft }: { spotKey: string; draft: SpotDraft }) => {
      if (storage.device) return devicePlantedSave(spotKey, draft);
      let photoPath = draft.photoPath;
      if (draft.file) {
        if (!PHOTO_TYPES.includes(draft.file.type) || draft.file.size > MAX_PHOTO_BYTES) throw new Error('Choose a JPG, PNG, or WebP photo under 5 MB.');
        const upload = await call({ action: 'photo-upload', spotKey, mime: draft.file.type });
        const { error } = await supabase.storage.from('planted-spot-photos').uploadToSignedUrl(upload.path, upload.token, draft.file, { contentType: draft.file.type });
        if (error) throw new Error('Your photo did not upload. Please try again.');
        photoPath = upload.path;
        await call({ action: 'planted-save', spotKey, planted: draft.planted, notes: draft.notes, photoPath, ...(draft.plantedAt ? { plantedAt: draft.plantedAt } : {}) });
      } else await call({ action: 'planted-save', spotKey, planted: draft.planted, notes: draft.notes, photoPath, ...(draft.plantedAt ? { plantedAt: draft.plantedAt } : {}) });
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['planted-spots', owner] }); },
  });
  return { owner, load, save, device: storage.device };
}
