import { useState, useMemo } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import { OpenCloseButton, PictureButton, PictureLine } from '@/components/layout/toolParts';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useMasterCrops, MasterCrop } from '@/hooks/useMasterCrops';
import { getCurrentSeasonalTasks } from '@/data/almanacData';
import { getLunarPhase } from '@/hooks/useLunarPhase';
import { suggestSuccession, SuccessionCandidate } from '@/lib/successionEngine';

interface HarvestItem {
  cropName: string;
  bedNumber: number;
  daysLeft: number;
  zoneColor: string;
  cropData: MasterCrop | null;
  bedmates: MasterCrop[];
}

interface PlantNowItem {
  crop: MasterCrop;
  reason: string;
}

const TwoWeekDashboard = () => {
  const [open, setOpen] = useState(false);
  const [expandedHarvest, setExpandedHarvest] = useState<number | null>(null);
  const { data: allCrops } = useMasterCrops();
  const lunar = useMemo(() => getLunarPhase(), []);

  // Fetch bed plantings with their beds
  const { data: plantings } = useQuery({
    queryKey: ['two-week-plantings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bed_plantings')
        .select('*, crop:master_crops(*), bed:garden_beds(*)');
      if (error) throw error;
      return data || [];
    },
    staleTime: 1000 * 60 * 5,
  });

  // Harvest countdown: beds with planted_at + harvest_days within 14 days
  const harvestItems = useMemo((): HarvestItem[] => {
    if (!plantings) return [];
    const now = Date.now();
    const twoWeeks = 14 * 24 * 60 * 60 * 1000;
    const items: HarvestItem[] = [];

    for (const p of plantings) {
      const crop = p.crop as any;
      const bed = p.bed as any;
      if (!crop?.harvest_days || !p.planted_at || !bed) continue;

      const plantedAt = new Date(p.planted_at).getTime();
      const harvestDate = plantedAt + crop.harvest_days * 24 * 60 * 60 * 1000;
      const daysLeft = Math.ceil((harvestDate - now) / (24 * 60 * 60 * 1000));

      if (daysLeft >= -3 && daysLeft <= 14) {
        // Gather bedmates (other crops in same bed)
        const bedmates: MasterCrop[] = plantings
          .filter(p2 => p2.bed_id === p.bed_id && p2.id !== p.id && p2.crop)
          .map(p2 => p2.crop as unknown as MasterCrop);

        items.push({
          cropName: crop.common_name || crop.name,
          bedNumber: bed.bed_number,
          daysLeft,
          zoneColor: bed.zone_color || '#888',
          cropData: crop as MasterCrop,
          bedmates,
        });
      }
    }
    return items.sort((a, b) => a.daysLeft - b.daysLeft);
  }, [plantings]);

  // Crops to plant now: match current month's planting_season
  const plantNowItems = useMemo((): PlantNowItem[] => {
    if (!allCrops) return [];
    const now = new Date();
    const month = now.toLocaleString('en-US', { month: 'long' }).toLowerCase();
    const shortMonth = now.toLocaleString('en-US', { month: 'short' }).toLowerCase();
    const seasonKeywords = [month, shortMonth];
    // Also match season names
    const m = now.getMonth();
    if (m >= 2 && m <= 4) seasonKeywords.push('spring');
    if (m >= 5 && m <= 7) seasonKeywords.push('summer');
    if (m >= 8 && m <= 10) seasonKeywords.push('fall', 'autumn');
    if (m === 11 || m <= 1) seasonKeywords.push('winter');

    const matches = allCrops.filter(c => {
      if (!c.planting_season || c.planting_season.length === 0) return false;
      return c.planting_season.some(s =>
        seasonKeywords.some(kw => s.toLowerCase().includes(kw))
      );
    });

    // Deduplicate and limit
    const seen = new Set<string>();
    const items: PlantNowItem[] = [];
    for (const c of matches) {
      const key = c.common_name || c.name;
      if (seen.has(key.toLowerCase())) continue;
      seen.add(key.toLowerCase());
      items.push({
        crop: c,
        reason: `${lunar.plantingType} window`,
      });
      if (items.length >= 8) break;
    }
    return items;
  }, [allCrops, lunar]);

  // Succession suggestions for harvest items
  const successionMap = useMemo(() => {
    if (!allCrops || harvestItems.length === 0) return new Map<number, SuccessionCandidate[]>();
    const map = new Map<number, SuccessionCandidate[]>();
    harvestItems.forEach((item, i) => {
      if (item.cropData) {
        const harvestDate = new Date();
        harvestDate.setDate(harvestDate.getDate() + Math.max(item.daysLeft, 0));
        map.set(i, suggestSuccession(item.cropData, allCrops, null, item.bedmates, harvestDate, 3));
      }
    });
    return map;
  }, [allCrops, harvestItems]);

  // Seasonal soil/spray tasks
  const seasonalTasks = useMemo(() => getCurrentSeasonalTasks(), []);

  const totalItems = harvestItems.length + plantNowItems.length + seasonalTasks.length;

  if (totalItems === 0) return null;

  const counts = [
    harvestItems.length > 0 && `${harvestItems.length} to pick`,
    plantNowItems.length > 0 && `${plantNowItems.length} to plant`,
    seasonalTasks.length > 0 && `${seasonalTasks.length} ${seasonalTasks.length === 1 ? "job" : "jobs"}`,
  ].filter(Boolean).join('. ');
  const title = 'flex items-center gap-2 text-lg font-semibold';

  return (
    <div className="garden-tool-details mx-auto mt-2 max-w-2xl space-y-3 rounded-xl border border-border bg-card p-4 text-base leading-relaxed">
      <h4 className={title}><Picture name="calendar" />The next two weeks</h4>
      <p>{counts}.</p>
      {harvestItems.some(h => h.daysLeft <= 3) && <PictureLine picture="harvest" className="font-semibold">Some plants are ready to pick now.</PictureLine>}
      <div className="flex flex-wrap gap-2">
        <OpenCloseButton open={open} name="the two-week list" onClick={() => setOpen(!open)} />
        <Link to="/weekly-tasks" className="scene-button gap-2"><Picture name="weekly" />See all garden jobs</Link>
      </div>

      {open && <div className="space-y-5">
        {harvestItems.length > 0 && <section aria-label="Ready to pick soon" className="space-y-2">
          <h5 className={title}><Picture name="harvest" />Ready to pick soon</h5>
          <ul className="space-y-2">
            {harvestItems.map((item, i) => {
              const suggestions = successionMap.get(i) || [];
              const isExpanded = expandedHarvest === i;
              return (
                <li key={i} className="space-y-2 rounded-xl border border-border p-3">
                  <p><strong>{item.cropName}</strong>, bed {item.bedNumber}: {item.daysLeft <= 0 ? 'ready to pick' : `${item.daysLeft} days to go`}.</p>
                  {suggestions.length > 0 && <PictureButton picture={isExpanded ? 'shut' : 'open'} aria-expanded={isExpanded} onClick={() => setExpandedHarvest(isExpanded ? null : i)}>
                    {isExpanded ? 'Close what to plant next' : 'Open what to plant next'}
                  </PictureButton>}
                  {isExpanded && suggestions.length > 0 && <ul className="space-y-1 rounded-xl bg-secondary p-3">
                    {suggestions.map((s, si) => <li key={si}><strong>{s.crop.common_name || s.crop.name}</strong>{s.crop.harvest_days ? `: about ${s.crop.harvest_days} days to grow` : ''}. {s.reasons[0]}</li>)}
                  </ul>}
                </li>
              );
            })}
          </ul>
        </section>}

        {plantNowItems.length > 0 && <section aria-label="Plants for this time of year" className="space-y-2">
          <h5 className={title}><Picture name="plant" />Plants for this time of year</h5>
          <p>Moon calendar note: {lunar.plantingType}. This is a tradition, not a rule.</p>
          <ul className="list-disc space-y-1 pl-6">{plantNowItems.map((item, i) => <li key={i}>{item.crop.common_name || item.crop.name}</li>)}</ul>
        </section>}

        {seasonalTasks.length > 0 && <section aria-label="Soil and garden jobs" className="space-y-2">
          <h5 className={title}><Picture name="jobs" />Soil and garden jobs</h5>
          <ul className="space-y-2">
            {seasonalTasks.map(task => <li key={task.id} className="rounded-xl border border-border p-3">
              <p>{task.task}</p>
              <p>How soon: {task.priority === 'high' ? 'do this first' : task.priority === 'medium' ? 'do this soon' : 'do this when you can'}.</p>
            </li>)}
          </ul>
        </section>}
      </div>}
    </div>
  );
};

export default TwoWeekDashboard;
