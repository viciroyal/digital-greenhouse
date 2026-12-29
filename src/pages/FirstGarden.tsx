import { GardenJourneyBar } from '@/components/crop-oracle/GardenJourneyBar';
import ContinueGardenButton from '@/components/crop-oracle/ContinueGardenButton';
import FirstThen from '@/components/layout/FirstThen';
import { Picture } from '@/components/layout/gardenPictures';
import { useGardenNext } from '@/hooks/useGardenNext';
import PageHeader from '@/components/layout/PageHeader';
import TaskDialog from '@/components/layout/TaskDialog';
import { useSceneTask } from '@/components/layout/useSceneTask';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sprout, Sun, SunMedium, CloudSun, TreePine, Salad, CookingPot, Flower2, Leaf, Check, Printer, ChevronRight, MapPin, X } from 'lucide-react';
import { useMasterCrops, type MasterCrop } from '@/hooks/useMasterCrops';
import { companionScore, getSynergyNotes } from '@/lib/companionScoring';
import { STATE_HARDINESS_ZONES, US_STATES } from '@/data/stateHardinessZones';
import FindMyStateButton from '@/components/FindMyStateButton';
import type { WeatherLocation } from '@/lib/stateFromCoordinates';
import { cropFitsZone, cropFitsPlantingMonth, plantingWindowText, MONTH_NAMES } from '@/lib/frostDates';

/* ─── WIZARD OPTIONS ─── */
type SpaceOption = 'windowsill' | 'patio' | 'small-bed' | 'big-yard';
type SunOption = 'full' | 'partial' | 'shade';
type GoalOption = 'salads' | 'cooking' | 'herbs' | 'flowers';

const SPACE_OPTIONS: { id: SpaceOption; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'windowsill', label: 'Window', desc: 'A few pots by the window', icon: <Sprout className="w-8 h-8" /> },
  { id: 'patio', label: 'Porch', desc: 'Pots on a porch or balcony', icon: <Leaf className="w-8 h-8" /> },
  { id: 'small-bed', label: 'Garden Box', desc: 'A wooden box filled with soil', icon: <TreePine className="w-8 h-8" /> },
  { id: 'big-yard', label: 'Big Yard', desc: 'Lots of room to grow', icon: <TreePine className="w-8 h-8" /> },
];

const SUN_OPTIONS: { id: SunOption; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'full', label: 'Lots of Sun', desc: 'Sunny most of the day', icon: <Sun className="w-8 h-8" /> },
  { id: 'partial', label: 'Some Sun', desc: 'Sunny for part of the day', icon: <SunMedium className="w-8 h-8" /> },
  { id: 'shade', label: 'Mostly Shade', desc: 'Not much sun', icon: <CloudSun className="w-8 h-8" /> },
];

const GOAL_OPTIONS: { id: GoalOption; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'salads', label: 'Salad', desc: 'Lettuce, tomatoes, cucumbers', icon: <Salad className="w-8 h-8" /> },
  { id: 'cooking', label: 'Dinner Veggies', desc: 'Peppers, onions, beans', icon: <CookingPot className="w-8 h-8" /> },
  { id: 'herbs', label: 'Herbs and Tea', desc: 'Basil, mint, chamomile', icon: <Leaf className="w-8 h-8" /> },
  { id: 'flowers', label: 'Flowers', desc: 'Pretty flowers that bees love', icon: <Flower2 className="w-8 h-8" /> },
];

/* ─── CROP SELECTION LOGIC ─── */

// Map goals to preferred categories/common names
const GOAL_CROPS: Record<GoalOption, string[]> = {
  salads: ['Lettuce', 'Tomato', 'Cucumber', 'Radish', 'Spinach', 'Arugula', 'Mesclun', 'Cherry Tomato', 'Snap Pea', 'Carrot'],
  cooking: ['Tomato', 'Pepper', 'Onion', 'Garlic', 'Bean', 'Squash', 'Eggplant', 'Potato', 'Sweet Potato', 'Okra'],
  herbs: ['Basil', 'Mint', 'Rosemary', 'Thyme', 'Cilantro', 'Parsley', 'Chamomile', 'Lavender', 'Oregano', 'Dill'],
  flowers: ['Marigold', 'Sunflower', 'Zinnia', 'Nasturtium', 'Calendula', 'Echinacea', 'Cosmos', 'Rose', 'Lavender', 'Bee Balm'],
};

const SHADE_FRIENDLY = ['Lettuce', 'Spinach', 'Arugula', 'Mint', 'Parsley', 'Cilantro', 'Radish', 'Mesclun', 'Kale', 'Chamomile', 'Calendula', 'Nasturtium'];

function pickRecipe(
  allCrops: MasterCrop[],
  space: SpaceOption,
  sun: SunOption,
  goals: GoalOption[],
): MasterCrop[] {
  const preferredNames = goals.flatMap(g => GOAL_CROPS[g]);
  const maxPlants = space === 'windowsill' ? 3 : space === 'patio' ? 4 : space === 'small-bed' ? 5 : 6;

  // Score and filter crops
  const scored = allCrops
    .filter(c => {
      const name = (c.common_name || c.name).toLowerCase();
      // For shade, only allow shade-friendly crops
      if (sun === 'shade' && !SHADE_FRIENDLY.some(s => name.includes(s.toLowerCase()))) return false;
      // For containers, only allow crops that fit (spacing ≤ 18")
      if ((space === 'windowsill' || space === 'patio') && c.spacing_inches) {
        const sp = parseInt(c.spacing_inches);
        if (!isNaN(sp) && sp > 18) return false;
      }
      return true;
    })
    .map(c => {
      const name = (c.common_name || c.name).toLowerCase();
      let score = 0;
      // Strong boost if name starts with a preferred crop keyword (word boundary)
      for (const pref of preferredNames) {
        const prefLower = pref.toLowerCase();
        // Match as whole word or at start of name
        const regex = new RegExp(`\\b${prefLower}\\b`);
        if (regex.test(name)) { score += 20; break; }
      }
      // Boost growth habit matching the goal
      if (goals.includes('herbs') && c.growth_habit === 'herb') score += 10;
      if (goals.includes('flowers') && (c.category === 'Dye/Fiber/Aromatic' || c.growth_habit === 'herb')) score += 8;
      // Boost easy-to-grow categories
      if (c.category === 'Sustenance') score += 2;
      // Boost shorter harvest days (beginner-friendly)
      if (c.harvest_days && c.harvest_days <= 60) score += 3;
      else if (c.harvest_days && c.harvest_days <= 90) score += 1;
      // Boost herbs for small spaces
      if ((space === 'windowsill' || space === 'patio') && c.growth_habit === 'herb') score += 3;
      return { crop: c, score };
    });

  // Sort by base score descending
  scored.sort((a, b) => b.score - a.score);

  // Greedy pick with companion soft-boost and diversity enforcement
  const picked: MasterCrop[] = [];
  const usedSpecies = new Set<string>();
  const usedCategories = new Map<string, number>();

  for (const entry of scored) {
    if (picked.length >= maxPlants) break;

    const { crop } = entry;

    // Deduplicate by scientific name (prevents 4 tomato varieties)
    const species = (crop.scientific_name || crop.name).toLowerCase().trim();
    if (usedSpecies.has(species)) continue;

    // Limit any single category to max 2 picks for variety
    const cat = crop.category || 'Other';
    const catCount = usedCategories.get(cat) || 0;
    if (catCount >= 2) continue;

    // Companion soft-boost: score against already-picked crops
    const compScore = companionScore(crop, picked);
    // Skip if heavy antagonist penalty
    if (compScore <= -10) continue;

    usedSpecies.add(species);
    usedCategories.set(cat, catCount + 1);
    picked.push(crop);
  }

  return picked;
}

/* ─── SIMPLE INSTRUCTIONS ─── */

function getPlainInstructions(crop: MasterCrop, space: SpaceOption): string[] {
  const instructions: string[] = [];
  const name = crop.common_name || crop.name;

  // Container size
  if (space === 'windowsill' || space === 'patio') {
    const gal = crop.min_container_gal;
    if (gal && gal <= 2) instructions.push(`Use a small pot (${gal}+ gallon)`);
    else if (gal && gal <= 5) instructions.push(`Use a medium pot (${gal}+ gallon)`);
    else if (gal) instructions.push(`Use a large pot (${gal}+ gallon)`);
    else instructions.push('Use a pot with drainage holes');
  } else {
    // Spacing
    if (crop.spacing_inches) instructions.push(`Space plants ${crop.spacing_inches}" apart`);
  }

  // Planting season
  if (crop.planting_season?.length) {
    instructions.push(`Plant in ${crop.planting_season.join(' or ')}`);
  }

  // Propagation
  if (crop.propagation_method === 'direct_sow') instructions.push('Sow seeds directly in soil');
  else if (crop.propagation_method === 'transplant') instructions.push('Start indoors or buy seedlings');
  else instructions.push('Sow seeds or buy seedlings');

  // Harvest
  if (crop.harvest_days) {
    if (crop.harvest_days <= 30) instructions.push(`Ready to pick in about ${crop.harvest_days} days — one of the fastest!`);
    else if (crop.harvest_days <= 60) instructions.push(`Ready to pick in about ${crop.harvest_days} days`);
    else if (crop.harvest_days <= 90) instructions.push(`Harvest in about ${Math.round(crop.harvest_days / 30)} months`);
    else instructions.push(`Harvest in about ${Math.round(crop.harvest_days / 30)} months — worth the wait!`);
  }

  // Watering tip
  instructions.push('Water when the top inch of soil feels dry');

  return instructions;
}

/* ─── COMPONENT ─── */

/** First / Then for each question on Home. */
const HOME_ROUTINE = [
  { first: 'Pick where your garden will live.', then: 'Pick how much sunshine it gets.' },
  { first: 'Pick how much sunshine it gets.', then: 'Pick what you want to grow.' },
  { first: 'Pick what you want to grow.', then: 'Tell us where you live.' },
  { first: 'Tell us where you live.', then: 'Pick the month you will plant.' },
  { first: 'Pick the month you will plant.', then: 'See your garden.' },
];

const FirstGarden = () => {
  const savedGarden = useGardenNext();
  const navigate = useNavigate();
  const [resultTask, setResultTask] = useSceneTask(['plant', 'more']);
  const [resultPlant, setResultPlant] = useState<string | null>(null);
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(false);
    window.addEventListener('afterprint', done);
    const frame = requestAnimationFrame(() => window.print());
    return () => { cancelAnimationFrame(frame); window.removeEventListener('afterprint', done); };
  }, [printing]);
  const { data: allCrops, isFetching, refetch } = useMasterCrops();
  const [step, setStep] = useState(0); // 0=space, 1=sun, 2=goal, 3=zone, 4=month, 5=result
  const questionArea = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (questionArea.current) questionArea.current.scrollTop = 0; }, [step]);
  const [space, setSpace] = useState<SpaceOption | null>(null);
  const [sun, setSun] = useState<SunOption | null>(null);
  const [goals, setGoals] = useState<GoalOption[]>([]);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [hardinessZone, setHardinessZone] = useState<number | null>(null);
  // A rounded weather area, kept only when a grown-up pressed Find my state.
  const [weatherLocation, setWeatherLocation] = useState<WeatherLocation | null>(null);
  const [hardinessSubZone, setHardinessSubZone] = useState<string | null>(null);
  const [plantingMonth, setPlantingMonth] = useState<number | null>(null); // 1 = January

  // Filter crops by hardiness zone before recipe generation
  const zonedCrops = useMemo(() => {
    if (!allCrops) return [];
    if (!hardinessZone) return allCrops;
    return allCrops.filter(c => cropFitsZone(c.hardiness_zone_min, c.hardiness_zone_max, hardinessZone));
  }, [allCrops, hardinessZone]);

  // Only plants whose estimated planting window holds the chosen month are offered.
  const monthCrops = useMemo(() => {
    if (!plantingMonth) return zonedCrops;
    return zonedCrops.filter(c => cropFitsPlantingMonth(c.planting_season, plantingMonth, hardinessZone));
  }, [zonedCrops, plantingMonth, hardinessZone]);

  const recipe = useMemo(() => {
    if (monthCrops.length === 0 || !space || !sun || goals.length === 0) return [];
    return pickRecipe(monthCrops, space, sun, goals);
  }, [monthCrops, space, sun, goals]);

  // Carries these exact picks into the studio, where they are sorted into beds or pots.
  const planPlaces = () => navigate('/crop-oracle', { state: { fromFirstGarden: true, cropIds: recipe.map(crop => crop.id), space, sun, hardinessZone, hardinessSubZone, selectedState, plantingMonth, ...(weatherLocation ? { weatherLocation } : {}) } });

  const handleNext = () => {
    if (step < 5) setStep(s => s + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
    else navigate(-1);
  };

  const handlePrint = () => {
    setPrinting(true);
  };

  const canAdvance = (step === 0 && space) || (step === 1 && sun) || (step === 2 && goals.length > 0) || step === 3;

  const stepTitles = [
    'Where will your garden live?',
    'How much sunshine does it get?',
    'What do you want to grow?',
    'Where do you live?',
    'When will you plant?',
  ];

  return (
    <div className="scene-step-page has-mobile-logos min-h-screen overflow-x-clip" style={{ background: 'hsl(var(--background))' }}>
      <PageHeader
        title="My First Garden"
        icon={<Sprout className="w-5 h-5" style={{ color: 'hsl(var(--muted-foreground))' }} aria-hidden="true" />}
        onBack={step > 0 ? handleBack : undefined}
      />

      {/* Home always opens the same way: today's routine, the four steps, My garden. */}
      {step < 5 && <section className="home-routine page-shell mt-3 space-y-2" aria-label="Today’s garden routine">
        <h2 className="home-routine-title text-lg font-semibold">Today’s garden routine</h2>
        {step === 0 && savedGarden.hasGarden ? <ContinueGardenButton />
          : <FirstThen first={HOME_ROUTINE[step].first} then={HOME_ROUTINE[step].then} firstPicture="plan" thenPicture={step === 4 ? 'garden' : 'plan'} />}
        <GardenJourneyBar selected="plan" done={[]} />
      </section>}

      {/* Progress dots */}
      {step < 5 && (
        <p className="page-step mb-2" style={{ color: 'hsl(var(--foreground))' }}>
          Step {step + 1} of 5
        </p>
      )}
      <div ref={questionArea} className="page-shell pb-6">
        <AnimatePresence mode="wait">
          {/* ─── STEPS 0-3: Questions ─── */}
          {step < 3 && (
            <motion.div
              key={`step-${step}`}
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
                {stepTitles[step]}
              </h2>

              {/* Usage hint */}
              <div className="flex items-center justify-center gap-2 mb-3">
                <motion.p
                  className="text-base"
                  style={{ color: 'hsl(var(--foreground))' }}
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {step === 0 && 'Tap one to go to the next question.'}
                  {step === 1 && 'Tap one to go to the next question.'}
                  {step === 2 && 'Pick as many as you like. Then press Next.'}
                </motion.p>
                {step === 2 && goals.length > 0 && (
                  <span
                    className="text-sm font-semibold px-3 py-1 rounded-full"
                    style={{ background: 'hsl(var(--secondary) / 0.15)', color: 'hsl(var(--foreground))' }}
                  >
                    {goals.length} picked
                  </span>
                )}
              </div>

              <div className="wizard-choice-grid grid grid-cols-2 gap-3">
                {(step === 0 ? SPACE_OPTIONS : step === 1 ? SUN_OPTIONS : GOAL_OPTIONS).map((opt) => {
                  const isSelected =
                    (step === 0 && space === opt.id) ||
                    (step === 1 && sun === opt.id) ||
                    (step === 2 && goals.includes(opt.id as GoalOption));

                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        if (step === 0) { setSpace(opt.id as SpaceOption); setStep(1); }
                        else if (step === 1) { setSun(opt.id as SunOption); setStep(2); }
                        else {
                          const g = opt.id as GoalOption;
                          setGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
                        }
                      }}
                      className="wizard-choice flex flex-col items-start gap-2 p-3 min-h-28 rounded-2xl text-left transition-all duration-300"
                      style={{
                        background: isSelected ? 'hsl(var(--card))' : 'hsl(var(--card))',
                        border: `2px solid ${isSelected ? 'hsl(var(--primary) / 0.45)' : 'hsl(var(--border))'}`,
                        boxShadow: isSelected ? '0 0 20px hsl(var(--foreground) / 0.06)' : 'none',
                      }}
                    >
                      <div
                        className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center"
                        style={{
                          background: isSelected ? 'hsl(var(--secondary) / 0.2)' : 'hsl(var(--card))',
                          color: isSelected ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))',
                        }}
                      >
                        {opt.icon}
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-lg" style={{ color: isSelected ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))' }}>
                          {opt.label}
                        </div>
                        <div className="text-base mt-0.5" style={{ color: 'hsl(var(--foreground))' }}>
                          {opt.desc}
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="w-8 h-8 flex-shrink-0" style={{ color: 'hsl(var(--muted-foreground))' }} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Next button */}
              <div className="scene-step-nav mt-4 flex flex-col items-center gap-3">
                <div className="flex items-center justify-between gap-3 w-full">
                {step > 0 && (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-base min-h-11"
                  style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '2px solid hsl(var(--border))' }}
                >
                  <ArrowLeft className="w-5 h-5" />
                  Back
                </button>
                )}
                {step === 2 && <motion.button
                  onClick={handleNext}
                  disabled={!canAdvance}
                  className="flex flex-1 max-w-xs ml-auto items-center justify-center gap-2 px-8 py-3 min-h-11 rounded-xl font-bold text-lg transition-all duration-300"
                  style={{
                    background: canAdvance ? 'hsl(var(--primary))' : 'hsl(var(--card))',
                    color: canAdvance ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                    boxShadow: canAdvance ? '0 4px 25px hsl(var(--foreground) / 0.06)' : 'none',
                    cursor: canAdvance ? 'pointer' : 'not-allowed',
                  }}
                  animate={canAdvance ? {
                    boxShadow: [
                      '0 4px 20px hsl(var(--foreground) / 0.06)',
                      '0 4px 35px hsl(var(--foreground) / 0.06)',
                      '0 4px 20px hsl(var(--foreground) / 0.06)',
                    ],
                  } : {}}
                  transition={{ boxShadow: { duration: 2, repeat: 0, ease: 'easeInOut' } }}
                >
                  Next
                  <motion.span
                    animate={canAdvance ? { x: [0, 4, 0] } : {}}
                    transition={{ duration: 1.2, repeat: 0, ease: 'easeInOut' }}
                  >
                    <ArrowRight className="w-6 h-6" />
                  </motion.span>
                </motion.button>}
                </div>

                {/* Hint text */}
                {!canAdvance && step === 2 && (
                  <p className="text-base" style={{ color: 'hsl(var(--foreground))' }}>
                    {step === 2 ? 'Pick at least one to keep going.' : 'Pick one to keep going.'}
                  </p>
                )}

                {/* Skip to Advanced */}
                <button
                  onClick={() => navigate('/studio-intake')}
                  className="text-base underline underline-offset-4 py-3 mt-2"
                  style={{ color: 'hsl(var(--foreground))' }}
                >
                  More tools for grown-ups →
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── STEP 3: Zone Selection ─── */}
          {step === 3 && (
            <motion.div
              key="step-zone"
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
                {stepTitles[3]}
              </h2>
              <p className="text-base text-center mb-6" style={{ color: 'hsl(var(--foreground))' }}>
                Ask a grown-up to help. Tap your state to go to the next question.
              </p>

              <FindMyStateButton
                className="mb-3"
                onFound={found => {
                  setSelectedState(found.state);
                  setHardinessZone(found.zone);
                  setHardinessSubZone(found.subZone);
                  setWeatherLocation(found.weatherLocation);
                  setStep(4);
                }}
              />

              <div
                className="state-choice-grid grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-80 overflow-y-auto rounded-xl p-3"
                style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
              >
                {US_STATES.map(state => {
                  const info = STATE_HARDINESS_ZONES[state];
                  const isActive = selectedState === state;
                  return (
                    <button
                      key={state}
                      onClick={() => {
                        if (state !== selectedState) setWeatherLocation(null);
                        setSelectedState(state);
                        setHardinessZone(info.zone);
                        setHardinessSubZone(info.subZone);
                        setStep(4);
                      }}
                      className="text-left px-3 py-3 min-h-11 rounded-lg text-base transition-all truncate"
                      style={{
                        background: isActive ? 'hsl(var(--card))' : 'hsl(var(--card))',
                        border: `1.5px solid ${isActive ? 'hsl(var(--primary) / 0.45)' : 'hsl(var(--border))'}`,
                        color: isActive ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))',
                      }}
                    >
                      <span className="font-semibold">{state}</span>
                    </button>
                  );
                })}
              </div>

              {selectedState && (
                <div
                  className="mt-3 px-3 py-2 rounded-xl flex items-center gap-2"
                  style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                >
                  <MapPin className="w-3.5 h-3.5" style={{ color: 'hsl(var(--muted-foreground))' }} />
                  <span className="text-base" style={{ color: 'hsl(var(--foreground))' }}>
                    {selectedState} — growing zone {hardinessSubZone}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedState(null);
                      setHardinessZone(null);
                      setHardinessSubZone(null);
                      setWeatherLocation(null);
                    }}
                    aria-label="Clear state"
                    className="ml-auto p-2"
                  >
                    <X className="w-5 h-5" style={{ color: 'hsl(var(--foreground))' }} />
                  </button>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-base min-h-11"
                  style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '2px solid hsl(var(--border))' }}
                >
                  <ArrowLeft className="w-5 h-5" />
                  Back
                </button>
                <motion.button
                  onClick={handleNext}
                  className="flex flex-1 max-w-xs ml-auto items-center justify-center gap-2 px-6 py-3 min-h-11 rounded-xl font-bold text-lg transition-all duration-300"
                  style={{
                    background: 'hsl(var(--secondary))',
                    color: 'hsl(var(--foreground))',
                  }}
                  animate={{
                    boxShadow: [
                      '0 4px 20px hsl(var(--foreground) / 0.06)',
                      '0 4px 35px hsl(var(--foreground) / 0.06)',
                      '0 4px 20px hsl(var(--foreground) / 0.06)',
                    ],
                  }}
                  transition={{ boxShadow: { duration: 2, repeat: 0, ease: 'easeInOut' } }}
                >
                  {selectedState ? 'Next' : 'Skip'}
                  <motion.span
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.2, repeat: 0, ease: 'easeInOut' }}
                  >
                    <ArrowRight className="w-6 h-6" />
                  </motion.span>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ─── STEP 4: Planting month ─── */}
          {step === 4 && (
            <div key="step-month">
              <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
                {stepTitles[4]}
              </h2>
              <p className="text-base text-center mb-3" style={{ color: 'hsl(var(--foreground))' }}>
                Tap one month to see your garden.
              </p>
              <div className="month-choice-grid grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MONTH_NAMES.map((name, index) => {
                  const isSelected = plantingMonth === index + 1;
                  return (
                    <button
                      key={name}
                      onClick={() => { setPlantingMonth(index + 1); setStep(5); }}
                      className="month-choice flex items-center gap-2 px-3 py-3 min-h-12 rounded-xl text-left text-lg font-semibold"
                      style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: `2px solid ${isSelected ? 'hsl(var(--primary) / 0.45)' : 'hsl(var(--border))'}` }}
                    >
                      <Picture name="calendar" className="h-6 w-6 flex-shrink-0" />
                      <span className="flex-1">{name}</span>
                      {isSelected && <Check className="w-6 h-6 flex-shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-base min-h-11"
                  style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '2px solid hsl(var(--border))' }}
                >
                  <ArrowLeft className="w-5 h-5" />
                  Back
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 5: Result ─── */}
          {step === 5 && (
            <motion.div
              key="result"
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="print:bg-white"
            >
              {!allCrops && isFetching && <div role="status" className="py-12 flex flex-col items-center gap-3 text-center">
                <Picture name="plants" className="h-12 w-12 text-primary" />
                <p className="text-lg font-semibold">Finding your plants. Please wait.</p>
              </div>}
              {/* No plants and nothing loading: the request failed, or it is waiting for the internet. */}
              {!allCrops && !isFetching && <div className="rounded-2xl border border-border bg-card p-4 mt-3 space-y-3">
                <p role="alert" className="text-lg font-semibold">We could not load the plants. Check your internet.</p>
                <p className="text-base">Your answers are still here.</p>
                <button className="scene-button scene-primary gap-2 w-full" onClick={() => refetch()}><Picture name="retry" />Try again</button>
              </div>}
              {allCrops && <>
              <div className="result-summary text-center mb-4">
                {recipe.length > 0 && <>
                  <div className="result-party text-4xl mb-3" aria-hidden="true">🎉</div>
                  <h2 className="text-3xl font-bold mb-2">Your Garden!</h2>
                </>}
                <p className="text-xl font-bold">
                  {goals.includes('salads') && goals.length === 1 ? '🥗 Salad Garden' :
                   goals.includes('cooking') && goals.length === 1 ? '🍳 Dinner Veggie Garden' :
                   goals.includes('herbs') && goals.length === 1 ? '🌿 Herb and Tea Garden' :
                   goals.includes('flowers') && goals.length === 1 ? '🌸 Flower Garden' :
                   '🌱 Mix-and-Match Garden'}
                </p>
                <p className="text-base mt-2">
                  {space === 'windowsill' ? 'Window' : space === 'patio' ? 'Porch' : space === 'small-bed' ? 'Garden box' : 'Big yard'} · {sun === 'full' ? 'Lots of sun' : sun === 'partial' ? 'Some sun' : 'Mostly shade'}{recipe.length > 0 && ` · ${recipe.length} ${recipe.length === 1 ? 'plant' : 'plants'}`}
                  {selectedState && hardinessSubZone && (
                    <span> · Zone {hardinessSubZone} ({STATE_HARDINESS_ZONES[selectedState]?.abbr})</span>
                  )}
                </p>
                {plantingMonth && <p className="text-lg font-semibold mt-2 flex items-center justify-center gap-2"><Picture name="calendar" />Planting in {MONTH_NAMES[plantingMonth - 1]}</p>}
                {plantingMonth && <p className="text-base mt-2">This is an estimate. Check the seed packet and local weather with a grown-up.</p>}
                {plantingMonth && !hardinessZone && <p className="text-base mt-1">You did not pick a state. We used general seasons. This is a wider estimate.</p>}
                {recipe.length > 0 && <p className="text-base mt-3">Tap a plant to see how to grow it.</p>}
              </div>

              {recipe.length === 0 && <div className="no-print rounded-2xl border border-border bg-card p-4 mb-3 space-y-3">
                <h2 className="text-lg font-semibold">No plants fit all those choices for this month.</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button className="scene-button gap-2" onClick={() => setStep(4)}><Picture name="calendar" />Change month</button>
                  <button className="scene-button gap-2" onClick={() => setStep(2)}><Picture name="plants" />Change what to grow</button>
                </div>
              </div>}
              {recipe.length > 0 && <>
                <div className="result-plants scene-topic-grid no-print">
                  {recipe.map((crop, index) => <button key={crop.id} className="scene-button min-h-20 justify-start text-left" onClick={() => { setResultPlant(crop.id); setResultTask('plant'); }}>{index + 1}. {crop.common_name || crop.name}</button>)}
                  <button className="scene-button" onClick={() => setResultTask('more')}>More and print</button>
                </div>
                <div className="result-next no-print">
                  <p className="text-base text-center">Your garden is not saved yet. Tap Plan where these go, then save it.</p>
                  <button className="scene-button scene-primary w-full gap-2" onClick={planPlaces}><Picture name="next" />Plan where these go</button>
                </div>
              </>}
              </>}
              <TaskDialog open={!!resultTask} printing={printing} title={resultTask === 'more' ? 'More garden choices' : recipe.find(c => c.id === resultPlant)?.common_name || recipe.find(c => c.id === resultPlant)?.name || 'My garden plants'} onClose={() => setResultTask(null)}>
              <div hidden={!printing && resultTask !== 'plant'}>
              {recipe.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-base" style={{ color: 'hsl(var(--foreground))' }}>We could not find plants for that. Go back and try other choices.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {recipe.map((crop, i) => {
                    const instructions = getPlainInstructions(crop, space!);
                    const synergies = getSynergyNotes(crop, recipe);
                    return (
                      <motion.div
                        key={crop.id}
                        hidden={!printing && resultPlant !== crop.id}
                        className="rounded-2xl p-5 relative overflow-hidden"
                        style={{
                          background: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                        }}
                        initial={false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.12, duration: 0.4 }}
                        whileHover={{
                          borderColor: 'hsl(var(--primary) / 0.45)',
                          boxShadow: '0 0 25px hsl(var(--foreground) / 0.06)',
                        }}
                      >
                        {/* Plant number badge */}
                        <div className="flex items-start gap-4">
                          <motion.div
                            className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold"
                            style={{
                              background: 'linear-gradient(135deg, hsl(var(--card)), hsl(var(--card)))',
                              color: 'hsl(var(--muted-foreground))',
                              border: '2px solid hsl(var(--primary) / 0.45)',
                              boxShadow: '0 0 12px hsl(var(--foreground) / 0.06)',
                            }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: i * 0.12 + 0.2, type: 'spring', damping: 12 }}
                          >
                            {i + 1}
                          </motion.div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-xl" style={{ color: 'hsl(var(--foreground))' }}>
                              {crop.common_name || crop.name}
                            </h3>
                            {crop.scientific_name && (
                              <p className="text-xs italic mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>{crop.scientific_name}</p>
                            )}

                            {/* Quick stats row */}
                            <div className="flex gap-2 mt-2 flex-wrap">
                              {crop.harvest_days && (
                                <span className="text-xs font-body px-2 py-1 rounded-lg inline-flex items-center gap-1"
                                  style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '1px solid hsl(var(--border))' }}>
                                  ⏱ {crop.harvest_days} days
                                </span>
                              )}
                              {crop.est_yield_lbs_per_plant != null && (
                                <span className="text-xs font-body px-2 py-1 rounded-lg inline-flex items-center gap-1"
                                  style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '1px solid hsl(var(--border))' }}>
                                  🌾 ~{crop.est_yield_lbs_per_plant} lbs
                                </span>
                              )}
                              {crop.hardiness_zone_min != null && crop.hardiness_zone_max != null && (
                                <span className="text-xs font-body px-2 py-1 rounded-lg inline-flex items-center gap-1"
                                  style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                                  🌍 Zone {Math.floor(crop.hardiness_zone_min)}–{Math.floor(crop.hardiness_zone_max)}
                                </span>
                              )}
                              {crop.planting_season && crop.planting_season.length > 0 && (
                                <span className="text-xs font-body px-2 py-1 rounded-lg inline-flex items-center gap-1"
                                  style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--border))' }}>
                                  📅 Planting time (estimate): {plantingWindowText(crop.planting_season, hardinessZone)}
                                </span>
                              )}
                            </div>

                            {plantingMonth && <p className="text-base mt-2 flex items-center gap-2"><Picture name="calendar" />This month fits its planting time.</p>}

                            {/* Companion synergy */}
                            {synergies.length > 0 && (
                              <div className="flex gap-1.5 mt-2 flex-wrap">
                                {synergies.map((note, k) => (
                                  <span key={k}
                                    className="text-xs font-body px-2 py-1 rounded-lg inline-flex items-center gap-1"
                                    style={{
                                      background: note.type === 'companion' ? 'hsl(var(--card))' : 'hsl(var(--card))',
                                      color: note.type === 'companion' ? 'hsl(var(--foreground))' : 'hsl(var(--destructive))',
                                      border: `1px solid ${note.type === 'companion' ? 'hsl(var(--border))' : 'hsl(var(--border))'}`,
                                    }}
                                  >
                                    {note.type === 'companion' ? '✦' : '⚠'} {note.message}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Step-by-step instructions */}
                            <div className="mt-3 space-y-1.5">
                              <p className="text-base font-semibold mb-1" style={{ color: 'hsl(var(--foreground))' }}>
                                How to grow it:
                              </p>
                              {instructions.map((inst, j) => (
                                <motion.div
                                  key={j}
                                  className="flex items-start gap-2.5 text-base rounded-lg px-2.5 py-2"
                                  style={{ color: 'hsl(var(--foreground))', background: 'hsl(var(--card))' }}
                                  initial={false}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: i * 0.12 + j * 0.08 + 0.3 }}
                                >
                                  <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
                                    style={{ background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', border: '1px solid hsl(var(--primary) / 0.45)' }}>
                                    {j + 1}
                                  </span>
                                  <span>{inst}</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              </div><div hidden={!printing && resultTask !== 'more'}>
              {/* What's Next section */}
              <motion.div
                className="mt-8 p-5 rounded-2xl text-center"
                style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <p className="text-lg font-bold mb-1" style={{ color: 'hsl(var(--foreground))' }}>For grown-ups</p>
                <p className="text-base mb-4" style={{ color: 'hsl(var(--foreground))' }}>
                  Print this plan, or sort these plants into beds or pots and see where each one goes.
                </p>
                <div className="flex flex-wrap gap-3 justify-center print:hidden">
                  <motion.button
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-5 py-3 min-h-12 rounded-xl text-base font-semibold transition-all"
                    style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '1px solid hsl(var(--border))' }}
                    whileHover={{ scale: 1.03, borderColor: 'hsl(var(--border))' }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Printer className="w-5 h-5" />
                    Print Plan
                  </motion.button>
                  <motion.button
                    onClick={() => planPlaces()}
                    className="flex items-center gap-2 px-5 py-3 min-h-12 rounded-xl text-base font-semibold transition-all"
                    style={{
                      background: 'hsl(var(--card))',
                      color: 'hsl(var(--foreground))',
                      border: '1px solid hsl(var(--primary) / 0.45)',
                    }}
                    animate={{
                      boxShadow: [
                        '0 0 10px hsl(var(--foreground) / 0.06)',
                        '0 0 25px hsl(var(--foreground) / 0.06)',
                        '0 0 10px hsl(var(--foreground) / 0.06)',
                      ],
                    }}
                    transition={{ boxShadow: { duration: 2, repeat: 0, ease: 'easeInOut' } }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Sprout className="w-5 h-5" />
                    Plan where these go
                    <motion.span animate={{ x: [0, 3, 0] }} transition={{ duration: 1, repeat: 0 }}>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.span>
                  </motion.button>
                </div>
              </motion.div>

              {/* Beginner tip */}
              <motion.div
                className="mt-4 p-3 rounded-xl text-center"
                style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <p className="text-base" style={{ color: 'hsl(var(--foreground))' }}>
                  💡 <strong>Tip:</strong> Start with 2 or 3 plants. You can add more later!
                </p>
              </motion.div>
              </div></TaskDialog>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FirstGarden;
