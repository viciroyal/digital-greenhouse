import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useGardenStorage } from './useGardenStorage';

export function useGardenToolRecord<T>(key: string, initial: T, cloudUserId: string | null = null) {
  const storage = useGardenStorage(cloudUserId);
  const client = useQueryClient();
  const queryKey = ['garden-tool', storage.owner, key];
  const load = useQuery({ queryKey, queryFn: async () => (await storage.read<T>(key)) ?? initial, enabled: storage.isLoaded, retry: false, refetchOnWindowFocus: false });
  const save = useMutation({ mutationFn: async (value: T) => {
    await storage.write(key, value); return value;
  },
  onMutate: value => {
    if (client.getQueryState(queryKey)?.status !== 'success') throw new Error('Load your saved settings before making changes. Try again.');
    const previous = client.getQueryData<T>(queryKey); client.setQueryData(queryKey, value); return { previous };
  },
  onError: (_, __, context) => { if (context) client.setQueryData(queryKey, context.previous ?? initial); },
  onSuccess: value => client.setQueryData(queryKey, value) });
  return { ...storage, load, save, value: load.data ?? initial };
}