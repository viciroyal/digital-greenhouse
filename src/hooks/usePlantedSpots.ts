import { useAuth } from '@clerk/clerk-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from '../../supabase/functions/garden-bed-settings/plantedSpots';

export interface PlantedRecord { spot_key: string; planted: boolean; planted_at: string | null; notes: string; photo_path: string | null; photoUrl: string | null }
export interface SpotDraft { planted: boolean; notes: string; photoPath: string | null; file?: File }
export function usePlantedSpots(cloudUserId: string | null, signature: string, enabled: boolean) {
  const { userId, getToken, isLoaded } = useAuth();
  const owner = userId ? `clerk:${userId}` : cloudUserId ? `cloud:${cloudUserId}` : null;
  const client = useQueryClient();
  const key = ['planted-spots', owner, signature];
  const call = async (body: unknown) => {
    const token = userId ? await getToken() : (await supabase.auth.getSession()).data.session?.access_token;
    if (!owner || !token) throw new Error('Sign in to keep your planted list.');
    const { data, error } = await supabase.functions.invoke('garden-bed-settings', { body, headers: { Authorization: `Bearer ${token}` } });
    if (error || data?.error) throw new Error(data?.error || 'Your planted list could not be saved or loaded. Please try again.');
    return data;
  };
  const load = useQuery({ queryKey: key, queryFn: async () => (await call({ action: 'planted-load' })).records as PlantedRecord[], enabled: enabled && isLoaded && !!owner, retry: false, staleTime: 0, refetchOnWindowFocus: true, refetchInterval: enabled ? 45 * 60 * 1000 : false });
  const save = useMutation({
    mutationFn: async ({ spotKey, draft }: { spotKey: string; draft: SpotDraft }) => {
      let photoPath = draft.photoPath;
      if (draft.file) {
        if (!PHOTO_TYPES.includes(draft.file.type) || draft.file.size > MAX_PHOTO_BYTES) throw new Error('Choose a JPG, PNG, or WebP photo under 5 MB.');
        const upload = await call({ action: 'photo-upload', spotKey, mime: draft.file.type });
        const { error } = await supabase.storage.from('planted-spot-photos').uploadToSignedUrl(upload.path, upload.token, draft.file, { contentType: draft.file.type });
        if (error) throw new Error('Your photo did not upload. Please try again.');
        photoPath = upload.path;
        await call({ action: 'planted-save', spotKey, planted: draft.planted, notes: draft.notes, photoPath });
      } else await call({ action: 'planted-save', spotKey, planted: draft.planted, notes: draft.notes, photoPath });
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['planted-spots', owner] }); },
  });
  return { owner, load, save };
}
