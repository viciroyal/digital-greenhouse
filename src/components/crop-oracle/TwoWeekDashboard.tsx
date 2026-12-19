import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Sprout, Scissors, Beaker, Calendar, Clock, ExternalLink, RefreshCw } from 'lucide-react';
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

  const priorityColor = harvestItems.some(h => h.daysLeft <= 3)
    ? 'hsl(var(--foreground))'
    : harvestItems.length > 0
      ? 'hsl(var(--foreground))'
      : 'hsl(var(--foreground))';

  return (
    <div className="garden-tool-details mx-auto max-w-2xl px-4 mt-2">
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, hsl(var(--card)), hsl(var(--card)))',
          border: `1px solid ${open ? priorityColor + '40' : 'hsl(var(--border))'}`,
          transition: 'border-color 0.3s',
        }}
      >
        {/* Header */}
        <button
          onClick={() => setOpen(!open)}
          className="w-full px-4 py-3 flex items-center gap-3 text-left"
        >
          <Calendar className="w-4 h-4" style={{ color: priorityColor }} />
          <div className="flex-1 min-w-0">
            <span className="text-sm font-body tracking-widest block" style={{ color: priorityColor }}>
              What to do next
            </span>
            <span className="text-sm font-body block mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
              {harvestItems.length > 0 && `${harvestItems.length} harvest`}
              {harvestItems.length > 0 && plantNowItems.length > 0 && ' · '}
              {plantNowItems.length > 0 && `${plantNowItems.length} to plant`}
              {(harvestItems.length > 0 || plantNowItems.length > 0) && seasonalTasks.length > 0 && ' · '}
              {seasonalTasks.length > 0 && `${seasonalTasks.length} tasks`}
            </span>
          </div>
          {harvestItems.some(h => h.daysLeft <= 3) && (
            <span
              className="text-sm font-body px-2 py-0.5 rounded-full animate-pulse"
              style={{ background: 'hsl(var(--card))', color: 'hsl(var(--destructive))', border: '1px solid hsl(var(--border))' }}
            >
              HARVEST NOW
            </span>
          )}
          <ChevronDown
            className="w-3.5 h-3.5 transition-transform"
            style={{
              color: 'hsl(var(--muted-foreground))',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </button>
        <div className="px-4 pb-3">          <Link to="/weekly-tasks" className="text-sm font-body px-2 py-0.5 rounded-full hover:opacity-80 transition-opacity"
            style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}
            onClick={(e) => e.stopPropagation()}>
            <ExternalLink className="w-2.5 h-2.5 inline mr-0.5" /> See all garden tasks
          </Link>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-4" style={{ borderTop: '1px solid hsl(var(--border))' }}>

                {/* ─── Harvest Countdown ─── */}
                {harvestItems.length > 0 && (
                  <div className="pt-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Scissors className="w-3 h-3" style={{ color: 'hsl(var(--muted-foreground))' }} />
                      <span className="text-sm font-body tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
                        HARVEST WINDOW
                      </span>
                    </div>
                    <div className="space-y-1">
                      {harvestItems.map((item, i) => {
                        const suggestions = successionMap.get(i) || [];
                        const isExpanded = expandedHarvest === i;
                        return (
                          <div key={i}>
                            <button
                              onClick={() => setExpandedHarvest(isExpanded ? null : i)}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors"
                              style={{
                                background: item.daysLeft <= 0
                                  ? 'hsl(var(--card))'
                                  : item.daysLeft <= 3
                                    ? 'hsl(var(--card))'
                                    : 'hsl(var(--card))',
                                border: `1px solid ${item.daysLeft <= 0 ? 'hsl(var(--border))' : isExpanded ? 'hsl(var(--border))' : 'hsl(var(--border))'}`,
                              }}
                            >
                              <div className="w-2 h-2 rounded-full" style={{ background: item.zoneColor, boxShadow: `0 0 4px ${item.zoneColor}60` }} />
                              <span className="text-sm font-body flex-1" style={{ color: 'hsl(var(--foreground))' }}>
                                {item.cropName}
                              </span>
                              <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                                Bed {item.bedNumber}
                              </span>
                              <span
                                className="text-sm font-body font-bold px-1.5 py-0.5 rounded"
                                style={{
                                  color: item.daysLeft <= 0
                                    ? 'hsl(var(--destructive))'
                                    : item.daysLeft <= 3
                                      ? 'hsl(var(--muted-foreground))'
                                      : 'hsl(var(--muted-foreground))',
                                  background: item.daysLeft <= 0
                                    ? 'hsl(var(--card))'
                                    : item.daysLeft <= 3
                                      ? 'hsl(var(--card))'
                                      : 'hsl(var(--card))',
                                }}
                              >
                                {item.daysLeft <= 0 ? 'READY' : `${item.daysLeft}d`}
                              </span>
                              {suggestions.length > 0 && (
                                <RefreshCw
                                  className="w-3 h-3 transition-transform"
                                  style={{
                                    color: isExpanded ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))',
                                    transform: isExpanded ? 'rotate(180deg)' : 'none',
                                  }}
                                />
                              )}
                            </button>

                            {/* Succession Suggestions */}
                            <AnimatePresence>
                              {isExpanded && suggestions.length > 0 && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="overflow-hidden"
                                >
                                  <div className="ml-4 mt-1 mb-1 space-y-1">
                                    <span className="text-sm font-body tracking-widest block mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>
                                      ↻ PLANT NEXT
                                    </span>
                                    {suggestions.map((s, si) => (
                                      <div
                                        key={si}
                                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-md"
                                        style={{
                                          background: `${s.crop.zone_color}08`,
                                          border: `1px solid ${s.crop.zone_color}20`,
                                        }}
                                      >
                                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: s.crop.zone_color }} />
                                        <span className="text-sm font-body flex-1" style={{ color: `${s.crop.zone_color}cc` }}>
                                          {s.crop.common_name || s.crop.name}
                                        </span>
                                        {s.crop.harvest_days && (
                                          <span className="text-sm font-body px-1 py-0.5 rounded" style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))' }}>
                                            {s.crop.harvest_days}d
                                          </span>
                                        )}
                                        <span className="text-sm font-body px-1 py-0.5 rounded" style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))' }}>
                                          {s.reasons[0]}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ─── Plant Now ─── */}
                {plantNowItems.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Sprout className="w-3 h-3" style={{ color: 'hsl(var(--muted-foreground))' }} />
                      <span className="text-sm font-body tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
                        PLANT THIS WINDOW
                      </span>
                      <span className="text-sm font-body px-1.5 py-0.5 rounded-full ml-auto"
                        style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                        {lunar.plantingType}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {plantNowItems.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-1.5 px-2 py-1 rounded-lg"
                          style={{
                            background: `${item.crop.zone_color}08`,
                            border: `1px solid ${item.crop.zone_color}20`,
                          }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.crop.zone_color }} />
                          <span className="text-sm font-body" style={{ color: `${item.crop.zone_color}cc` }}>
                            {item.crop.common_name || item.crop.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ─── Seasonal Tasks ─── */}
                {seasonalTasks.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Beaker className="w-3 h-3" style={{ color: 'hsl(var(--muted-foreground))' }} />
                      <span className="text-sm font-body tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
                        SOIL & FIELD TASKS
                      </span>
                    </div>
                    <div className="space-y-1">
                      {seasonalTasks.map(task => (
                        <div
                          key={task.id}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg"
                          style={{
                            background: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                          }}
                        >
                          <Clock className="w-3 h-3" style={{
                            color: task.priority === 'high'
                              ? 'hsl(var(--destructive))'
                              : task.priority === 'medium'
                                ? 'hsl(var(--muted-foreground))'
                                : 'hsl(var(--muted-foreground))',
                          }} />
                          <span className="text-sm font-body flex-1" style={{ color: 'hsl(var(--foreground))' }}>
                            {task.task}
                          </span>
                          <span
                            className="text-sm font-body px-1.5 py-0.5 rounded uppercase"
                            style={{
                              background: task.priority === 'high' ? 'hsl(var(--card))' : 'hsl(var(--card))',
                              color: task.priority === 'high'
                                ? 'hsl(var(--destructive))'
                                : task.priority === 'medium'
                                  ? 'hsl(var(--muted-foreground))'
                                  : 'hsl(var(--muted-foreground))',
                            }}
                          >
                            {task.priority}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TwoWeekDashboard;
