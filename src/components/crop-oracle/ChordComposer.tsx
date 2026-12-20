import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Plus, Check, Crown, Leaf, Sparkles, Pickaxe, Zap, X, ChevronDown, Lock, CalendarDays, Users, Wand2, Loader2 } from 'lucide-react';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog';
import {
  useGardenBeds, useAllBedPlantings, useAddPlanting, useRemovePlanting,
  type GardenBed, type BedPlanting, type ComplexityScore,
  calculateComplexityScore, type ChordInterval, CHORD_INTERVALS,
} from '@/hooks/useGardenBeds';
import { useAdminRole } from '@/hooks/useAdminRole';
import type { MasterCrop } from '@/hooks/useMasterCrops';
import { CHORD_RECIPES } from '@/data/chordRecipes';
import { CSA_PHASES, getCurrentPhase } from '@/components/master-build/SeasonalMovements';
import { toast } from '@/lib/calmToast';

/* ─── Constants ─── */
const ZONE_COLORS: Record<number, string> = {
  396: '#FF0000', 417: '#FF7F00', 528: '#FFFF00',
  639: '#00FF00', 741: '#0000FF', 852: '#9B59B6', 963: '#8B00FF',
};

const NOTE_MAP: Record<number, string> = {
  396: 'C', 417: 'D', 528: 'E', 639: 'F', 741: 'G', 852: 'A', 963: 'B',
};

const FREQ_TO_ZONE: Record<number, number> = {
  396: 1, 417: 2, 528: 3, 639: 4, 741: 5, 852: 6, 963: 7,
};

const INTERVAL_META: Record<string, { icon: React.ReactNode; shortLabel: string; color: string }> = {
  'Root (Lead)':      { icon: <Leaf className="w-3 h-3" />,     shortLabel: '1st',  color: 'hsl(var(--muted-foreground))' },
  '3rd (Triad)':      { icon: <Sparkles className="w-3 h-3" />, shortLabel: '3rd',  color: 'hsl(var(--muted-foreground))' },
  '5th (Stabilizer)': { icon: <Pickaxe className="w-3 h-3" />,  shortLabel: '5th',  color: 'hsl(var(--muted-foreground))' },
  '7th (Signal)':     { icon: <Zap className="w-3 h-3" />,      shortLabel: '7th',  color: 'hsl(var(--muted-foreground))' },
};

/** Map chord recipe interval labels to ChordInterval keys */
const RECIPE_INTERVAL_MAP: Record<string, ChordInterval> = {
  '1st': 'Root (Lead)',
  '3rd': '3rd (Triad)',
  '5th': '5th (Stabilizer)',
  '7th': '7th (Signal)',
};

interface SeasonalSuggestion {
  interval: ChordInterval;
  crop: MasterCrop;
  source: 'companion' | 'recipe';
  label: string;
}

interface ChordComposerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeFrequency: number | null;
  onAssignCrop?: (crop: MasterCrop) => void;
  pendingCrop: MasterCrop | null;
  onClearPending: () => void;
  allCrops?: MasterCrop[];
}

const ChordComposer = ({
  open, onOpenChange, activeFrequency,
  pendingCrop, onClearPending, allCrops,
}: ChordComposerProps) => {
  const { isAdmin } = useAdminRole();
  const { data: beds } = useGardenBeds();
  const { data: allPlantingsMap } = useAllBedPlantings();
  const addPlanting = useAddPlanting();
  const removePlanting = useRemovePlanting();
  const [selectedBedId, setSelectedBedId] = useState<string | null>(null);
  const [showBedPicker, setShowBedPicker] = useState(false);

  // Filter beds to active frequency zone
  const zoneBeds = useMemo(() => {
    if (!beds || !activeFrequency) return [];
    return beds.filter(b => b.frequency_hz === activeFrequency);
  }, [beds, activeFrequency]);

  // Auto-select first bed or emptiest
  const selectedBed = useMemo(() => {
    if (!zoneBeds.length) return null;
    if (selectedBedId) {
      const found = zoneBeds.find(b => b.id === selectedBedId);
      if (found) return found;
    }
    // Pick bed with fewest plantings
    if (allPlantingsMap) {
      const sorted = [...zoneBeds].sort((a, b) => {
        const aCount = allPlantingsMap[a.id]?.length || 0;
        const bCount = allPlantingsMap[b.id]?.length || 0;
        return aCount - bCount;
      });
      return sorted[0];
    }
    return zoneBeds[0];
  }, [zoneBeds, selectedBedId, allPlantingsMap]);

  // Get plantings for the selected bed
  const bedPlantings = useMemo(() => {
    if (!selectedBed || !allPlantingsMap) return [];
    return allPlantingsMap[selectedBed.id] || [];
  }, [selectedBed, allPlantingsMap]);

  // Build chord status
  const chordStatus = useMemo(() => {
    const status: Record<ChordInterval, BedPlanting | null> = {
      'Root (Lead)': null,
      '3rd (Triad)': null,
      '5th (Stabilizer)': null,
      '7th (Signal)': null,
    };
    for (const p of bedPlantings) {
      const interval = p.crop?.chord_interval as ChordInterval;
      if (interval && interval in status) {
        status[interval] = p;
      }
    }
    return status;
  }, [bedPlantings]);

  const has11th = selectedBed?.inoculant_type !== null && selectedBed?.inoculant_type !== undefined;
  const has13th = selectedBed?.aerial_crop_id !== null && selectedBed?.aerial_crop_id !== undefined;

  const complexityScore: ComplexityScore = useMemo(() => {
    const boolStatus: Record<ChordInterval, boolean> = {
      'Root (Lead)': !!chordStatus['Root (Lead)'],
      '3rd (Triad)': !!chordStatus['3rd (Triad)'],
      '5th (Stabilizer)': !!chordStatus['5th (Stabilizer)'],
      '7th (Signal)': !!chordStatus['7th (Signal)'],
    };
    return calculateComplexityScore(boolStatus, has11th, has13th);
  }, [chordStatus, has11th, has13th]);

  const zoneColor = activeFrequency ? ZONE_COLORS[activeFrequency] || '#888' : '#888';
  const note = activeFrequency ? NOTE_MAP[activeFrequency] || '?' : '?';

  // ─── Seasonal Picks Logic ───
  const currentPhase = useMemo(() => getCurrentPhase(), []);
  const zoneNum = activeFrequency ? FREQ_TO_ZONE[activeFrequency] : null;
  const isInSeason = currentPhase && zoneNum ? currentPhase.zones.includes(zoneNum) : false;

  const seasonalSuggestions = useMemo((): SeasonalSuggestion[] => {
    if (!activeFrequency || !allCrops || !selectedBed) return [];
    const suggestions: SeasonalSuggestion[] = [];
    const emptyIntervals = CHORD_INTERVALS.filter(iv => !chordStatus[iv]);
    if (emptyIntervals.length === 0) return [];

    const bedWidthInches = (selectedBed.bed_width_ft || 2.5) * 12;

    const fitsInBed = (crop: MasterCrop): boolean => {
      const spacing = parseFloat(crop.spacing_inches || '0');
      return spacing > 0 && spacing <= bedWidthInches;
    };

    // Get the Root crop for season/harvest reference
    const rootPlanting = chordStatus['Root (Lead)'];
    const rootCropData = rootPlanting?.crop;
    const rootFullCrop = rootCropData
      ? allCrops.find(c => c.id === rootCropData.id)
      : null;
    const companionNames = rootFullCrop?.companion_crops || [];
    const rootSeasons = rootFullCrop?.planting_season || [];
    const rootHarvest = rootFullCrop?.harvest_days ?? null;

    /** Score a candidate for season/harvest compatibility with root */
    const seasonScore = (crop: MasterCrop): number => {
      if (!rootFullCrop) return 0;
      let score = 0;
      const cropSeasons = crop.planting_season || [];
      for (const s of cropSeasons) {
        if (rootSeasons.includes(s)) score += 2;
      }
      if (rootHarvest !== null && crop.harvest_days !== null) {
        const diff = Math.abs(crop.harvest_days - rootHarvest);
        if (diff <= 15) score += 2;
        else if (diff <= 30) score += 1;
      }
      return score;
    };

    const usedIds = new Set<string>();
    // Exclude already-planted crops
    for (const iv of CHORD_INTERVALS) {
      const p = chordStatus[iv];
      if (p?.crop) usedIds.add(p.crop.id);
    }

    const recipes = CHORD_RECIPES.filter(r => r.frequencyHz === activeFrequency);

    for (const interval of emptyIntervals) {
      let found: MasterCrop | undefined;
      let source: 'companion' | 'recipe' = 'companion';

      // 1. Try companion guild first, sorted by season compatibility
      if (companionNames.length > 0) {
        const companionMatches = companionNames
          .map(name => allCrops.find(c =>
            !usedIds.has(c.id) &&
            (c.common_name?.toLowerCase() === name.toLowerCase() ||
             c.name.toLowerCase() === name.toLowerCase()) &&
            c.chord_interval === interval &&
            fitsInBed(c)
          ))
          .filter(Boolean) as MasterCrop[];

        // Sort by season compatibility
        companionMatches.sort((a, b) => seasonScore(b) - seasonScore(a));
        found = companionMatches[0];
      }

      // 2. Fallback to chord recipes, prefer season-compatible matches
      if (!found && recipes.length > 0) {
        let matchedRecipeName = '';
        const recipeCandidates: { crop: MasterCrop; recipeName: string }[] = [];
        for (const recipe of recipes) {
          const recipeInterval = recipe.intervals.find(
            ri => RECIPE_INTERVAL_MAP[ri.interval] === interval
          );
          if (recipeInterval) {
            const recipeMatch = allCrops.find(c =>
              !usedIds.has(c.id) &&
              (c.common_name?.toLowerCase() === recipeInterval.cropName.toLowerCase() ||
              c.name.toLowerCase() === recipeInterval.cropName.toLowerCase()) &&
              fitsInBed(c)
            );
            if (recipeMatch) {
              recipeCandidates.push({ crop: recipeMatch, recipeName: recipe.chordName });
            }
          }
        }

        if (recipeCandidates.length > 0) {
          // Sort by season compatibility
          recipeCandidates.sort((a, b) => seasonScore(b.crop) - seasonScore(a.crop));
          found = recipeCandidates[0].crop;
          source = 'recipe';
          matchedRecipeName = recipeCandidates[0].recipeName;
        }

        if (found) {
          usedIds.add(found.id);
          suggestions.push({
            interval,
            crop: found,
            source,
            label: `From ${matchedRecipeName || 'Recipe'}`,
          });
          continue;
        }
      }

      if (found) {
        usedIds.add(found.id);
        suggestions.push({
          interval,
          crop: found,
          source,
          label: source === 'companion'
            ? `From ${rootFullCrop?.common_name || rootFullCrop?.name}'s guild`
            : `From Recipe`,
        });
      }
    }
    return suggestions;
  }, [activeFrequency, allCrops, selectedBed, chordStatus]);

  const handleAssign = () => {
    if (!pendingCrop || !selectedBed || !isAdmin) return;
    const interval = pendingCrop.chord_interval as ChordInterval;
    if (!interval || !(interval in chordStatus)) {
      toast.error('This crop has no chord interval assignment.');
      onClearPending();
      return;
    }
    if (chordStatus[interval]) {
      toast.error(`${interval} slot is already filled. Remove the existing crop first.`);
      onClearPending();
      return;
    }

    const bedL = selectedBed.bed_length_ft || 60;
    const bedW = selectedBed.bed_width_ft || 2.5;
    const plantCount = pendingCrop.spacing_inches
      ? Math.floor((bedL * 12 * bedW * 12) / (parseFloat(pendingCrop.spacing_inches) ** 2 * 0.866)) || 1
      : 1;

    addPlanting.mutate({
      bedId: selectedBed.id,
      cropId: pendingCrop.id,
      guildRole: pendingCrop.guild_role || 'Lead',
      plantCount,
    }, {
      onSuccess: () => {
        toast.success(`${pendingCrop.common_name || pendingCrop.name} → ${interval}`);
        onClearPending();
      },
      onError: (err) => {
        toast.error(`Failed: ${(err as Error).message}`);
      },
    });
  };

  const handleRemove = (planting: BedPlanting) => {
    if (!selectedBed || !isAdmin) return;
    removePlanting.mutate({ plantingId: planting.id, bedId: selectedBed.id }, {
      onSuccess: () => toast.success(`Removed ${planting.crop?.common_name || planting.crop?.name}`),
    });
  };

  const handleSuggestionAssign = (suggestion: SeasonalSuggestion) => {
    if (!selectedBed || !isAdmin) return;
    const bedL = selectedBed.bed_length_ft || 60;
    const bedW = selectedBed.bed_width_ft || 2.5;
    const plantCount = suggestion.crop.spacing_inches
      ? Math.floor((bedL * 12 * bedW * 12) / (parseFloat(suggestion.crop.spacing_inches) ** 2 * 0.866)) || 1
      : 1;
    addPlanting.mutate({
      bedId: selectedBed.id,
      cropId: suggestion.crop.id,
      guildRole: suggestion.crop.guild_role || 'Lead',
      plantCount,
    }, {
      onSuccess: () => toast.success(`${suggestion.crop.common_name || suggestion.crop.name} → ${suggestion.interval}`),
      onError: (err) => toast.error(`Failed: ${(err as Error).message}`),
    });
  };

  const [showAutoConfirm, setShowAutoConfirm] = useState(false);
  const [autoComposing, setAutoComposing] = useState(false);

  /** Compute plant counts for each suggestion (used in preview & execution) */
  const suggestionPlantCounts = useMemo(() => {
    if (!selectedBed) return [];
    const bedL = selectedBed.bed_length_ft || 60;
    const bedW = selectedBed.bed_width_ft || 2.5;
    return seasonalSuggestions.map(s => {
      const count = s.crop.spacing_inches
        ? Math.floor((bedL * 12 * bedW * 12) / (parseFloat(s.crop.spacing_inches) ** 2 * 0.866)) || 1
        : 1;
      return { ...s, plantCount: count };
    });
  }, [seasonalSuggestions, selectedBed]);

  const handleAutoComposeAll = async () => {
    if (!selectedBed || !isAdmin || suggestionPlantCounts.length === 0) return;
    setShowAutoConfirm(false);
    setAutoComposing(true);
    let successCount = 0;

    for (const item of suggestionPlantCounts) {
      try {
        await addPlanting.mutateAsync({
          bedId: selectedBed.id,
          cropId: item.crop.id,
          guildRole: item.crop.guild_role || 'Lead',
          plantCount: item.plantCount,
        });
        successCount++;
      } catch {
        // skip failed slots
      }
    }
    setAutoComposing(false);
    if (successCount > 0) {
      toast.success(`🎵 Auto-Composed ${successCount} slot${successCount > 1 ? 's' : ''}`);
    }
  };

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[340px] sm:w-[380px] p-0 overflow-y-auto"
        style={{
          background: 'hsl(var(--card))',
          borderLeft: `2px solid ${zoneColor}40`,
        }}
      >
        <SheetHeader className="p-4 pb-2" style={{ borderBottom: `1px solid ${zoneColor}20` }}>
          <div className="flex items-center gap-2">
            <Music className="w-5 h-5" style={{ color: zoneColor }} />
            <SheetTitle className="text-sm font-body font-bold tracking-wider" style={{ color: zoneColor }}>
              CHORD COMPOSER
            </SheetTitle>
            {!isAdmin && (
              <span className="ml-auto flex items-center gap-1 text-sm font-body px-1.5 py-0.5 rounded"
                style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                <Lock className="w-2.5 h-2.5" /> VIEW ONLY
              </span>
            )}
          </div>
          <SheetDescription className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
            {isAdmin
              ? `Build a chord for ${note}/${activeFrequency}Hz beds`
              : `Viewing chord status for ${note}/${activeFrequency}Hz beds`
            }
          </SheetDescription>
        </SheetHeader>

        <div className="p-4 space-y-4">
          {/* ─── Bed Picker ─── */}
          <div>
            <span className="text-sm font-body tracking-wider block mb-1.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
              SELECT BED
            </span>
            <button
              onClick={() => setShowBedPicker(!showBedPicker)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left"
              style={{
                background: `${zoneColor}10`,
                border: `1px solid ${zoneColor}30`,
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ background: zoneColor, boxShadow: `0 0 6px ${zoneColor}60` }} />
                <span className="text-xs font-body font-bold" style={{ color: 'hsl(var(--foreground))' }}>
                {selectedBed ? `Bed ${selectedBed.bed_number}` : 'No beds in zone'}
                </span>
                {selectedBed && (
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    {selectedBed.zone_name} • {selectedBed.bed_length_ft || 60}×{selectedBed.bed_width_ft || 2.5}ft
                  </span>
                )}
              </div>
              <ChevronDown className="w-3.5 h-3.5" style={{ color: 'hsl(var(--muted-foreground))', transform: showBedPicker ? 'rotate(180deg)' : '' }} />
            </button>
            <AnimatePresence>
              {showBedPicker && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-1 rounded-lg overflow-hidden" style={{ border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }}>
                    {zoneBeds.map(bed => {
                      const plantCount = allPlantingsMap?.[bed.id]?.length || 0;
                      const isSelected = selectedBed?.id === bed.id;
                      return (
                        <button
                          key={bed.id}
                          onClick={() => { setSelectedBedId(bed.id); setShowBedPicker(false); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-left"
                          style={{
                            background: isSelected ? `${zoneColor}15` : 'transparent',
                            borderBottom: '1px solid hsl(var(--border))',
                          }}
                        >
                          <div className="w-2 h-2 rounded-full" style={{ background: zoneColor }} />
                          <span className="text-xs font-body flex-1" style={{ color: isSelected ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))' }}>
                            Bed {bed.bed_number}
                          </span>
                          <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                            {plantCount}/4 slots
                          </span>
                          {isSelected && <Check className="w-3 h-3" style={{ color: zoneColor }} />}
                        </button>
                      );
                    })}
                    {zoneBeds.length === 0 && (
                      <div className="px-3 py-4 text-center">
                        <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                          No beds in this frequency zone
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ─── Complexity Score ─── */}
          {selectedBed && (
            <div className="rounded-xl p-3" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-body tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  VOICING COMPLEXITY
                </span>
                <div className="flex items-center gap-1.5">
                  {complexityScore.isMasterConductor && (
                    <Crown className="w-3.5 h-3.5" style={{ color: 'hsl(var(--muted-foreground))' }} />
                  )}
                  <span className="text-xs font-body font-bold" style={{
                    color: complexityScore.percentage >= 80 ? 'hsl(var(--muted-foreground))'
                      : complexityScore.percentage >= 60 ? 'hsl(var(--muted-foreground))'
                      : 'hsl(var(--muted-foreground))',
                  }}>
                    {complexityScore.percentage}% — {complexityScore.label}
                  </span>
                </div>
              </div>
              {/* Progress bar */}
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'hsl(var(--card))' }}>
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${complexityScore.percentage}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  style={{
                    background: complexityScore.percentage === 100
                      ? `linear-gradient(90deg, ${zoneColor}, hsl(var(--secondary)))`
                      : zoneColor,
                    boxShadow: `0 0 8px ${zoneColor}60`,
                  }}
                />
              </div>
            </div>
          )}

          {/* ─── Seasonal Picks Banner ─── */}
          {selectedBed && seasonalSuggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl overflow-hidden"
              style={{
                background: isInSeason
                  ? (currentPhase ? currentPhase.gradient : 'hsl(var(--card))')
                  : 'hsl(var(--card))',
                border: `1px solid ${isInSeason ? (currentPhase?.borderColor || 'hsl(var(--border))') : 'hsl(var(--border))'}`,
              }}
            >
              <div className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <CalendarDays className="w-4 h-4" style={{ color: isInSeason ? (currentPhase?.borderColor || zoneColor) : 'hsl(var(--muted-foreground))' }} />
                  <span className="text-sm font-body font-bold tracking-wider" style={{ color: isInSeason ? (currentPhase?.borderColor || zoneColor) : 'hsl(var(--muted-foreground))' }}>
                    SEASONAL PICKS
                  </span>
                  {isInSeason && currentPhase && (
                    <motion.span
                      className="text-sm font-body px-1.5 py-0.5 rounded-full ml-auto"
                      style={{
                        background: `${currentPhase.borderColor}20`,
                        border: `1px solid ${currentPhase.borderColor}`,
                        color: currentPhase.borderColor,
                      }}
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      ● IN SEASON
                    </motion.span>
                  )}
                  {!isInSeason && (
                    <span className="text-sm font-body px-1.5 py-0.5 rounded-full ml-auto"
                      style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                      OFF SEASON
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                {seasonalSuggestions.map((suggestion, i) => {
                    const meta = INTERVAL_META[suggestion.interval];
                    // Season/harvest alignment with Root crop
                    const rootPlanting = chordStatus['Root (Lead)'];
                    const rootCropPartial = rootPlanting?.crop;
                    const rootCrop = rootCropPartial && allCrops ? allCrops.find(c => c.id === rootCropPartial.id) : null;
                    const rootSeasons = rootCrop?.planting_season || [];
                    const rootHarvest = rootCrop?.harvest_days ?? null;
                    const sugSeasons = suggestion.crop.planting_season || [];
                    const sugHarvest = suggestion.crop.harvest_days ?? null;
                    const sharedSeasons = rootSeasons.filter(s => sugSeasons.includes(s));
                    const harvestDiff = rootHarvest !== null && sugHarvest !== null
                      ? sugHarvest - rootHarvest : null;
                    const hasSeasonData = sugSeasons.length > 0;
                    const hasOverlap = sharedSeasons.length > 0;

                    return (
                      <motion.div
                        key={suggestion.interval}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="flex flex-col gap-1 px-2.5 py-1.5 rounded-lg"
                        style={{
                          background: `${meta.color}10`,
                          border: `1px solid ${meta.color}25`,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span style={{ color: meta.color }}>{meta.icon}</span>
                          <div className="flex-1 min-w-0">
                            <span className="text-sm font-body font-bold block truncate" style={{ color: 'hsl(var(--foreground))' }}>
                              {suggestion.crop.common_name || suggestion.crop.name}
                            </span>
                            <span className="text-sm font-body flex items-center gap-1" style={{ color: 'hsl(var(--muted-foreground))' }}>
                              {suggestion.source === 'companion' ? <Users className="w-2.5 h-2.5 inline" /> : '🎵'}
                              {' '}{suggestion.label}
                            </span>
                          </div>
                          {isAdmin ? (
                            <button
                              onClick={() => handleSuggestionAssign(suggestion)}
                              disabled={addPlanting.isPending}
                              className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                              style={{
                                background: `${meta.color}20`,
                                border: `1px solid ${meta.color}40`,
                              }}
                              title={`Add ${suggestion.crop.common_name || suggestion.crop.name} to ${suggestion.interval}`}
                            >
                              <Plus className="w-3 h-3" style={{ color: meta.color }} />
                            </button>
                          ) : (
                            <span className="text-sm font-body" style={{ color: meta.color }}>
                              {meta.shortLabel}
                            </span>
                          )}
                        </div>
                        {/* Season & Harvest Alignment Badges */}
                        {rootCrop && (
                          <div className="flex items-center gap-1 flex-wrap ml-5">
                            {hasSeasonData && hasOverlap && (
                              <span className="text-sm font-body px-1.5 py-0.5 rounded inline-flex items-center gap-0.5"
                                style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                                ✓ {sharedSeasons.join(', ')}
                              </span>
                            )}
                            {hasSeasonData && !hasOverlap && (
                              <span className="text-sm font-body px-1.5 py-0.5 rounded inline-flex items-center gap-0.5"
                                style={{ background: 'hsl(var(--card))', color: 'hsl(var(--destructive))', border: '1px solid hsl(var(--border))' }}>
                                ⚠ No shared season
                              </span>
                            )}
                            {!hasSeasonData && (
                              <span className="text-sm font-body px-1.5 py-0.5 rounded inline-flex items-center gap-0.5"
                                style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                                ⚠ No season data
                              </span>
                            )}
                            {harvestDiff !== null && (
                              <span className="text-sm font-body px-1.5 py-0.5 rounded inline-flex items-center gap-0.5"
                                style={{
                                  background: Math.abs(harvestDiff) <= 15 ? 'hsl(var(--card))' : Math.abs(harvestDiff) <= 30 ? 'hsl(var(--card))' : 'hsl(var(--card))',
                                  color: Math.abs(harvestDiff) <= 15 ? 'hsl(var(--muted-foreground))' : Math.abs(harvestDiff) <= 30 ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))',
                                  border: `1px solid ${Math.abs(harvestDiff) <= 15 ? 'hsl(var(--border))' : Math.abs(harvestDiff) <= 30 ? 'hsl(var(--border))' : 'hsl(var(--border))'}`,
                                }}>
                                🌾 {harvestDiff > 0 ? '+' : ''}{harvestDiff}d vs root
                              </span>
                            )}
                            {sugHarvest === null && rootHarvest !== null && (
                              <span className="text-sm font-body px-1.5 py-0.5 rounded inline-flex items-center gap-0.5"
                                style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                                🌾 No harvest data
                              </span>
                            )}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
                {/* Auto-Compose All Button */}
                {isAdmin && seasonalSuggestions.length > 1 && (
                  <motion.button
                    onClick={() => setShowAutoConfirm(true)}
                    disabled={autoComposing || addPlanting.isPending}
                    className="w-full mt-2.5 flex items-center justify-center gap-2 py-2 rounded-lg font-body text-sm font-bold tracking-wider"
                    style={{
                      background: `linear-gradient(135deg, ${zoneColor}25, ${zoneColor}15)`,
                      border: `1px solid ${zoneColor}50`,
                      color: zoneColor,
                      opacity: autoComposing ? 0.7 : 1,
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {autoComposing ? (
                      <><Loader2 className="w-3.5 h-3.5 animate-spin" /> COMPOSING...</>
                    ) : (
                      <><Wand2 className="w-3.5 h-3.5" /> AUTO-COMPOSE ALL ({seasonalSuggestions.length})</>
                    )}
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}

          {/* ─── Chord Slots (Ground Layer) ─── */}
          {selectedBed && (
            <div>
              <span className="text-sm font-body tracking-wider block mb-2" style={{ color: 'hsl(var(--muted-foreground))' }}>
                GROUND INTERVALS
              </span>
              <div className="space-y-1.5">
                {CHORD_INTERVALS.map(interval => {
                  const meta = INTERVAL_META[interval];
                  const planting = chordStatus[interval];
                  const crop = planting?.crop;
                  const isEmpty = !planting;

                  return (
                    <div
                      key={interval}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg"
                      style={{
                        background: isEmpty ? 'hsl(var(--card))' : `${meta.color}12`,
                        border: `1px solid ${isEmpty ? 'hsl(var(--border))' : `${meta.color}35`}`,
                      }}
                    >
                      <span style={{ color: meta.color }}>{meta.icon}</span>
                      <span className="text-sm font-body font-bold w-8" style={{ color: meta.color }}>
                        {meta.shortLabel}
                      </span>
                      {crop ? (
                        <span className="text-sm font-body flex-1 truncate" style={{ color: 'hsl(var(--foreground))' }}>
                          {crop.common_name || crop.name}
                        </span>
                      ) : (
                        <span className="text-sm font-body flex-1 italic" style={{ color: 'hsl(var(--foreground))' }}>
                          Empty
                        </span>
                      )}
                      {isAdmin && planting && (
                        <button
                          onClick={() => handleRemove(planting)}
                          className="w-5 h-5 rounded flex items-center justify-center shrink-0"
                          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                        >
                          <X className="w-3 h-3" style={{ color: 'hsl(var(--destructive))' }} />
                        </button>
                      )}
                      {isEmpty && !isAdmin && (
                        <span className="text-sm font-body" style={{ color: 'hsl(var(--foreground))' }}>—</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─── Overlay Intervals (11th / 13th) ─── */}
          {selectedBed && (
            <div>
              <span className="text-sm font-body tracking-wider block mb-2" style={{ color: 'hsl(var(--muted-foreground))' }}>
                BIOLOGICAL OVERLAYS
              </span>
              <div className="space-y-1.5">
                {/* 11th - Fungal */}
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-lg"
                  style={{
                    background: has11th ? 'hsl(var(--card))' : 'hsl(var(--card))',
                    border: `1px solid ${has11th ? 'hsl(var(--border))' : 'hsl(var(--border))'}`,
                  }}
                >
                  <span className="text-sm">🍄</span>
                  <span className="text-sm font-body font-bold w-8" style={{ color: 'hsl(var(--muted-foreground))' }}>11th</span>
                  {has11th ? (
                    <span className="text-sm font-body flex-1 truncate" style={{ color: 'hsl(var(--foreground))' }}>
                      {selectedBed.inoculant_type}
                    </span>
                  ) : (
                    <span className="text-sm font-body flex-1 italic" style={{ color: 'hsl(var(--foreground))' }}>
                      No inoculant
                    </span>
                  )}
                  {has11th && <Check className="w-3 h-3" style={{ color: 'hsl(var(--muted-foreground))' }} />}
                </div>
                {/* 13th - Aerial */}
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-lg"
                  style={{
                    background: has13th ? 'hsl(var(--card))' : 'hsl(var(--card))',
                    border: `1px solid ${has13th ? 'hsl(var(--border))' : 'hsl(var(--border))'}`,
                  }}
                >
                  <span className="text-sm">🌿</span>
                  <span className="text-sm font-body font-bold w-8" style={{ color: 'hsl(var(--muted-foreground))' }}>13th</span>
                  {has13th ? (
                    <span className="text-sm font-body flex-1 truncate" style={{ color: 'hsl(var(--foreground))' }}>
                      {(selectedBed as any).aerial_crop?.common_name || (selectedBed as any).aerial_crop?.name || 'Assigned'}
                    </span>
                  ) : (
                    <span className="text-sm font-body flex-1 italic" style={{ color: 'hsl(var(--foreground))' }}>
                      No aerial crop
                    </span>
                  )}
                  {has13th && <Check className="w-3 h-3" style={{ color: 'hsl(var(--muted-foreground))' }} />}
                </div>
              </div>
              <p className="text-sm font-body mt-1.5" style={{ color: 'hsl(var(--foreground))' }}>
                11th &amp; 13th are set from the Conductor bed detail panel.
              </p>
            </div>
          )}

          {/* ─── Pending Crop Assignment ─── */}
          <AnimatePresence>
            {isAdmin && pendingCrop && selectedBed && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="rounded-xl p-3"
                style={{
                  background: `${zoneColor}10`,
                  border: `2px solid ${zoneColor}50`,
                  boxShadow: `0 0 20px ${zoneColor}15`,
                }}
              >
                <span className="text-sm font-body tracking-wider block mb-2" style={{ color: zoneColor }}>
                  ASSIGN TO BED {selectedBed.bed_number}
                </span>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: ZONE_COLORS[pendingCrop.frequency_hz] || '#888' }} />
                  <span className="text-xs font-body font-bold" style={{ color: 'hsl(var(--foreground))' }}>
                    {pendingCrop.common_name || pendingCrop.name}
                  </span>
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    → {pendingCrop.chord_interval || 'No interval'}
                  </span>
                </div>
                {pendingCrop.frequency_hz !== activeFrequency && (
                  <div className="rounded-lg px-2 py-1.5 mb-2 flex items-center gap-1.5"
                    style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
                    <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                      ⚠ Cross-zone: {pendingCrop.frequency_hz}Hz → {activeFrequency}Hz bed
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={handleAssign}
                    disabled={addPlanting.isPending}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-body font-bold"
                    style={{
                      background: zoneColor,
                      color: 'hsl(var(--foreground))',
                      opacity: addPlanting.isPending ? 0.6 : 1,
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {addPlanting.isPending ? 'ASSIGNING...' : 'ASSIGN'}
                  </button>
                  <button
                    onClick={onClearPending}
                    className="px-3 py-2 rounded-lg text-xs font-body"
                    style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}
                  >
                    CANCEL
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ─── No Bed Selected ─── */}
          {!selectedBed && activeFrequency && (
            <div className="text-center py-8">
              <Music className="w-8 h-8 mx-auto mb-2" style={{ color: 'hsl(var(--foreground))' }} />
              <p className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                No beds found in {note}/{activeFrequency}Hz zone.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>

    {/* ─── Auto-Compose Confirmation Dialog ─── */}
    <AlertDialog open={showAutoConfirm} onOpenChange={setShowAutoConfirm}>
      <AlertDialogContent
        className="max-w-sm rounded-2xl border-0 p-0 overflow-hidden"
        style={{
          background: 'hsl(var(--card))',
          border: `2px solid ${zoneColor}40`,
          boxShadow: `0 0 40px ${zoneColor}15`,
        }}
      >
        <AlertDialogHeader className="p-4 pb-2" style={{ borderBottom: `1px solid ${zoneColor}15` }}>
          <div className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" style={{ color: zoneColor }} />
            <AlertDialogTitle className="text-sm font-body font-bold tracking-wider" style={{ color: zoneColor }}>
              AUTO-COMPOSE ALL
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-sm font-body mt-1" style={{ color: 'hsl(var(--muted-foreground))' }}>
            The following crops will be planted into Bed {selectedBed?.bed_number}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="p-4 space-y-1.5">
          {suggestionPlantCounts.map((item) => {
            const meta = INTERVAL_META[item.interval];
            return (
              <div
                key={item.interval}
                className="flex items-center gap-2 px-3 py-2 rounded-lg"
                style={{ background: `${meta.color}10`, border: `1px solid ${meta.color}20` }}
              >
                <span style={{ color: meta.color }}>{meta.icon}</span>
                <span className="text-sm font-body font-bold w-8" style={{ color: meta.color }}>
                  {meta.shortLabel}
                </span>
                <span className="text-sm font-body flex-1 truncate" style={{ color: 'hsl(var(--foreground))' }}>
                  {item.crop.common_name || item.crop.name}
                </span>
                <span className="text-sm font-body font-bold" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  ×{item.plantCount}
                </span>
              </div>
            );
          })}
          {selectedBed && (
            <div className="pt-2 flex items-center justify-between">
              <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                Bed: {selectedBed.bed_length_ft || 60}ft × {selectedBed.bed_width_ft || 2.5}ft
              </span>
              <span className="text-sm font-body font-bold" style={{ color: 'hsl(var(--muted-foreground))' }}>
                Total: {suggestionPlantCounts.reduce((s, i) => s + i.plantCount, 0)} plants
              </span>
            </div>
          )}
        </div>

        <AlertDialogFooter className="p-4 pt-0 flex gap-2">
          <AlertDialogCancel
            className="flex-1 rounded-lg font-body text-sm font-bold tracking-wider"
            style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}
          >
            CANCEL
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleAutoComposeAll}
            className="flex-1 rounded-lg font-body text-sm font-bold tracking-wider flex items-center justify-center gap-1.5"
            style={{ background: zoneColor, color: 'hsl(var(--foreground))' }}
          >
            <Wand2 className="w-3.5 h-3.5" />
            COMPOSE {suggestionPlantCounts.length} SLOTS
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
};

export default ChordComposer;
