import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { readSavedBedPlan, type SavedBedPlan } from '@/components/crop-oracle/savedBedPlan';
import { deviceRead, deviceWrite } from '@/lib/deviceGarden';
import { useGardenStorage } from './useGardenStorage';

export function useSavedBedPlan(cloudUserId: string | null) {
  const storage = useGardenStorage(cloudUserId);
  const { owner, isLoaded, call } = storage;
  const queryClient = useQueryClient();
  const key = ['current-bed-plan', owner];
  const load = useQuery({
    queryKey: key,
    queryFn: async () => {
      const data = storage.device ? (await deviceRead<{ plan: unknown; savedAt: string }>('bed-plan')) ?? { plan: null, savedAt: null } : await call({ action: 'load' });
      const plan = data.plan === null ? null : readSavedBedPlan(data.plan);
      if (data.plan !== null && !plan) throw new Error('Saved bed settings need checking. Please save this plan again.');
      return { plan, savedAt: data.savedAt as string | null };
    },
    enabled: isLoaded && !!owner,
    retry: false, refetchOnWindowFocus: false,
  });
  const save = useMutation({
    mutationFn: async (plan: SavedBedPlan) => {
      if (!readSavedBedPlan(plan)) throw new Error('Check your bed settings before saving.');
      const data = storage.device ? { savedAt: new Date().toISOString() } : await call({ action: 'save', plan });
      if (storage.device) await deviceWrite('bed-plan', { plan, savedAt: data.savedAt });
      return { plan, savedAt: data.savedAt as string };
    },
    onSuccess: data => { queryClient.setQueryData(key, data); },
  });
  return { owner, isLoaded, load, save, device: storage.device };
}