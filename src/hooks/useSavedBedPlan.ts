import { useAuth } from '@clerk/clerk-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { readSavedBedPlan, type SavedBedPlan } from '@/components/crop-oracle/savedBedPlan';

export function useSavedBedPlan(cloudUserId: string | null) {
  const { userId: clerkUserId, getToken, isLoaded } = useAuth();
  const queryClient = useQueryClient();
  const owner = clerkUserId ? `clerk:${clerkUserId}` : cloudUserId ? `cloud:${cloudUserId}` : null;
  const key = ['current-bed-plan', owner];
  const call = async (body: unknown) => {
    if (!owner) throw new Error('Sign in to save your bed settings.');
    const token = clerkUserId ? await getToken() : (await supabase.auth.getSession()).data.session?.access_token;
    if (!token) throw new Error('Sign in to save your bed settings.');
    const { data, error } = await supabase.functions.invoke('garden-bed-settings', { body, headers: { Authorization: `Bearer ${token}` } });
    if (error || data?.error) throw new Error('Your bed settings could not be saved or loaded. Please try again.');
    return data;
  };
  const load = useQuery({
    queryKey: key,
    queryFn: async () => {
      const data = await call({ action: 'load' });
      const plan = data.plan === null ? null : readSavedBedPlan(data.plan);
      if (data.plan !== null && !plan) throw new Error('Saved bed settings need checking. Please save this plan again.');
      return { plan, savedAt: data.savedAt as string | null };
    },
    enabled: isLoaded && !!owner,
    retry: false, refetchOnWindowFocus: false,
  });
  const save = useMutation({
    mutationFn: async (plan: SavedBedPlan) => {
      const data = await call({ action: 'save', plan });
      return { plan, savedAt: data.savedAt as string };
    },
    onSuccess: data => { queryClient.setQueryData(key, data); },
  });
  return { owner, isLoaded, load, save };
}