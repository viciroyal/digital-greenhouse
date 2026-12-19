import { useGardenToolRecord } from './useGardenToolRecord';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSavedBedPlan } from '@/hooks/useSavedBedPlan';
import { usePlantedSpots } from '@/hooks/usePlantedSpots';
import { JOURNEY_STEPS, nextGardenAction } from '@/lib/gardenJourney';
import { allSavedSpots, type PlacesPlan } from '../../supabase/functions/garden-bed-settings/plantedSpots';

/** The saved garden's current step and next action, for pages outside the garden plan. */
export function useGardenNext() {
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => setUserId(session?.user?.id ?? null));
    supabase.auth.getSession().then(({ data: { session } }) => setUserId(session?.user?.id ?? null));
    return () => subscription.unsubscribe();
  }, []);
  const saved = useSavedBedPlan(userId);
  const plan = saved.load.data?.plan ?? null;
  const journal = usePlantedSpots(userId, JSON.stringify(plan), !!plan);
  const jobs = useGardenToolRecord<string[]>(`before:${plan?.firstPlace?.id ?? 'main'}`, [], userId);
  return useMemo(() => {
    const error = saved.load.error?.message || journal.load.error?.message || jobs.load.error?.message;
    if (!saved.owner || !plan) return { hasGarden: false, error, loading: !saved.isLoaded || saved.load.isLoading, next: null, stepNumber: 0, stepLabel: '' };
    const spots = allSavedSpots(plan as PlacesPlan);
    const records = journal.load.data ?? [];
    const next = nextGardenAction({ bedSized: Number(plan.bed.width) > 0 && Number(plan.bed.length) > 0, signedIn: true, saved: true,
      jobsDone: jobs.value.length, jobsTotal: 5, marked: spots.length, planted: spots.filter(spot => records.some(r => r.spot_key === spot.key && r.planted)).length });
    const index = JOURNEY_STEPS.findIndex(step => step.id === next.step);
    return { hasGarden: true, error, loading: !saved.isLoaded || journal.load.isLoading || jobs.load.isLoading, next, stepNumber: index + 1, stepLabel: JOURNEY_STEPS[index].label };
  }, [jobs.value, jobs.load.error, jobs.load.isLoading, saved.owner, saved.isLoaded, saved.load.error, saved.load.isLoading, plan, journal.load.data, journal.load.error, journal.load.isLoading]);
}
