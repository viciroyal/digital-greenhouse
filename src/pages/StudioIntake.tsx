import { GardenJourneyBar } from '@/components/crop-oracle/GardenJourneyBar';
import PageHeader from '@/components/layout/PageHeader';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sprout, Leaf, Sun, SunMedium, CloudSun, TreePine, Tractor, Home as HomeIcon, Salad, CookingPot, Flower2, Check, MapPin, X } from 'lucide-react';
import EshuLoader from '@/components/EshuLoader';
import { STATE_HARDINESS_ZONES, US_STATES } from '@/data/stateHardinessZones';
import FindMyStateButton from '@/components/FindMyStateButton';
import type { WeatherLocation } from '@/lib/stateFromCoordinates';

/* ─── Types ─── */
type GoalOption = 'roots' | 'vines' | 'summer' | 'salads' | 'spice' | 'medicine' | 'shield';

/* ─── Environment mapping from space choice ─── */
const SPACE_OPTIONS = [
  { id: 'pot', label: 'Pots', desc: 'On a porch, balcony or window', icon: <Sprout className="w-8 h-8" /> },
  { id: 'raised-bed', label: 'Garden Box', desc: 'A wooden box filled with soil', icon: <Leaf className="w-8 h-8" /> },
  { id: 'farm', label: 'Farm', desc: 'Long rows in a big field', icon: <Tractor className="w-8 h-8" />, pro: true },
  { id: 'high-tunnel', label: 'High Tunnel', desc: 'A covered tunnel that keeps plants warm', icon: <HomeIcon className="w-8 h-8" />, pro: true },
  { id: 'food-forest', label: 'Food Forest', desc: 'Trees, bushes and plants growing together', icon: <TreePine className="w-8 h-8" />, pro: true },
];

const SUN_OPTIONS = [
  { id: 'full', label: 'Lots of Sun', desc: 'Sunny most of the day', icon: <Sun className="w-8 h-8" /> },
  { id: 'partial', label: 'Some Sun', desc: 'Sunny for part of the day', icon: <SunMedium className="w-8 h-8" /> },
  { id: 'shade', label: 'Mostly Shade', desc: 'Not much sun', icon: <CloudSun className="w-8 h-8" /> },
];

/* ─── Goal options mapped to frequency zones ─── */
const GOAL_OPTIONS: { id: GoalOption; label: string; desc: string; icon: React.ReactNode; hz: number }[] = [
  { id: 'roots', label: 'Root Crops', desc: 'Potatoes, beets, carrots', icon: <Sprout className="w-8 h-8" />, hz: 396 },
  { id: 'vines', label: 'Vine Crops', desc: 'Squash, melons, cucumbers', icon: <Leaf className="w-8 h-8" />, hz: 417 },
  { id: 'summer', label: 'Summer Crops', desc: 'Tomatoes, corn, beans', icon: <Sun className="w-8 h-8" />, hz: 528 },
  { id: 'salads', label: 'Salad Crops', desc: 'Lettuce, greens, herbs', icon: <Salad className="w-8 h-8" />, hz: 639 },
  { id: 'spice', label: 'Spice & Flavor', desc: 'Peppers and tasty herbs', icon: <CookingPot className="w-8 h-8" />, hz: 741 },
  { id: 'medicine', label: 'Medicine Crops', desc: 'Plants for teas that help you feel good', icon: <Flower2 className="w-8 h-8" />, hz: 852 },
  { id: 'shield', label: 'Shield Crops', desc: 'Garlic and onions that keep bugs away', icon: <TreePine className="w-8 h-8" />, hz: 963 },
];

const StudioIntake = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0=space, 1=sun, 2=goals, 3=zone
  const questionArea = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (questionArea.current) questionArea.current.scrollTop = 0; }, [step]);
  const [space, setSpace] = useState<string | null>(null);
  const [sun, setSun] = useState<string | null>(null);
  const [goals, setGoals] = useState<GoalOption[]>([]);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [hardinessZone, setHardinessZone] = useState<number | null>(null);
  const [hardinessSubZone, setHardinessSubZone] = useState<string | null>(null);
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  // A rounded weather area, kept only when a grown-up pressed Find my state.
  const [weatherLocation, setWeatherLocation] = useState<WeatherLocation | null>(null);
  const [stateSearch, setStateSearch] = useState('');

  const canAdvance = (step === 0 && space) || (step === 1 && sun) || (step === 2 && goals.length > 0) || step === 3;

  const stepTitles = [
    'Where will your garden live?',
    'How much sunshine does it get?',
    'What do you want to grow?',
    'Where do you live?',
  ];

  const handleFinish = (zone = hardinessZone, subZone = hardinessSubZone, stateName = selectedState, area = weatherLocation) => {
    // Map goals to zone hz values
    const selectedZoneHz = goals.map(g => GOAL_OPTIONS.find(opt => opt.id === g)!.hz);

    navigate('/crop-oracle', {
      state: {
        fromIntake: true,
        environment: space,
        zoneHz: selectedZoneHz,
        hardinessZone: zone,
        hardinessSubZone: subZone,
        selectedState: stateName,
        ...(area ? { weatherLocation: area } : {}),
        sun,
      },
    });
  };

  const handleNext = () => {
    if (step === 3) {
      handleFinish();
    } else {
      setStep(s => s + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
    else navigate(-1);
  };

  const filteredStates = useMemo(() => {
    if (!stateSearch) return US_STATES;
    return US_STATES.filter(s => s.toLowerCase().includes(stateSearch.toLowerCase()));
  }, [stateSearch]);

  return (
    <div className="scene-step-page min-h-screen overflow-x-clip" style={{ background: 'hsl(var(--background))' }}>
      <PageHeader
        title="Garden Planner"
        icon={<Sprout className="w-5 h-5" style={{ color: 'hsl(var(--muted-foreground))' }} aria-hidden="true" />}
        onBack={handleBack}
      />

      <div className="page-shell mt-3"><GardenJourneyBar selected="plan" done={[]} /></div>
      <p className="page-lede page-shell mt-2 mb-2">
        More choices for bigger gardens.
      </p>
      <p className="page-step mb-2" style={{ color: 'hsl(var(--foreground))' }}>
        Step {step + 1} of 4
      </p>

      <div ref={questionArea} className="page-shell pb-6">
        <AnimatePresence mode="wait">
          {/* ─── STEP 0: Space / Environment ─── */}
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
                {stepTitles[0]}
              </h2>
              <motion.p
                className="text-center text-base mb-3"
                style={{ color: 'hsl(var(--foreground))' }}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
              >
                Tap one to go to the next question.
              </motion.p>

              <div className="wizard-choice-grid grid grid-cols-2 gap-3">
                {SPACE_OPTIONS.map(opt => {
                  const isSelected = space === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => { setSpace(opt.id); setStep(1); }}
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
                          background: isSelected ? 'hsl(var(--secondary) / 0.15)' : 'hsl(var(--card))',
                          color: isSelected ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))',
                        }}
                      >
                        {opt.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xl" style={{ color: isSelected ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))' }}>
                            {opt.label}
                          </span>
                          {opt.pro && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap" style={{ background: 'hsl(var(--secondary) / 0.25)', color: 'hsl(var(--foreground))' }}>
                              Bigger garden
                            </span>
                          )}
                        </div>
                        <div className="text-base mt-0.5" style={{ color: 'hsl(var(--foreground))' }}>{opt.desc}</div>
                      </div>
                      {isSelected && <Check className="w-8 h-8 flex-shrink-0" style={{ color: 'hsl(var(--muted-foreground))' }} />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ─── STEP 1: Sun ─── */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
                {stepTitles[1]}
              </h2>
              <motion.p
                className="text-center text-base mb-3"
                style={{ color: 'hsl(var(--foreground))' }}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
              >
                Tap one to go to the next question.
              </motion.p>

              <div className="wizard-choice-grid grid grid-cols-2 gap-3">
                {SUN_OPTIONS.map(opt => {
                  const isSelected = sun === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => { setSun(opt.id); setStep(2); }}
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
                          background: isSelected ? 'hsl(var(--secondary) / 0.15)' : 'hsl(var(--card))',
                          color: isSelected ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))',
                        }}
                      >
                        {opt.icon}
                      </div>
                      <div className="flex-1">
                        <span className="font-bold text-xl" style={{ color: isSelected ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))' }}>
                          {opt.label}
                        </span>
                        <div className="text-base mt-0.5" style={{ color: 'hsl(var(--foreground))' }}>{opt.desc}</div>
                      </div>
                      {isSelected && <Check className="w-8 h-8 flex-shrink-0" style={{ color: 'hsl(var(--muted-foreground))' }} />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ─── STEP 2: Goals (multi-select) ─── */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
                {stepTitles[2]}
              </h2>
              <div className="flex items-center justify-center gap-2 mb-3">
                <motion.p
                  className="text-base"
                  style={{ color: 'hsl(var(--foreground))' }}
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  Pick as many as you like. Then press Next.
                </motion.p>
                {goals.length > 0 && (
                  <span
                    className="text-sm font-semibold px-3 py-1 rounded-full"
                    style={{ background: 'hsl(var(--secondary) / 0.15)', color: 'hsl(var(--foreground))' }}
                  >
                    {goals.length} picked
                  </span>
                )}
              </div>

              <div className="studio-goal-grid grid gap-2.5">
                {GOAL_OPTIONS.map(opt => {
                  const isSelected = goals.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setGoals(prev =>
                          prev.includes(opt.id)
                            ? prev.filter(g => g !== opt.id)
                            : [...prev, opt.id]
                        );
                      }}
                      className="wizard-choice flex flex-col items-start gap-2 p-3 min-h-28 rounded-2xl text-left transition-all duration-300"
                      style={{
                        background: isSelected ? 'hsl(var(--card))' : 'hsl(var(--card))',
                        border: `2px solid ${isSelected ? 'hsl(var(--primary) / 0.45)' : 'hsl(var(--border))'}`,
                        boxShadow: isSelected ? '0 0 15px hsl(var(--foreground) / 0.06)' : 'none',
                      }}
                    >
                      <div
                        className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center"
                        style={{
                          background: isSelected ? 'hsl(var(--secondary) / 0.15)' : 'hsl(var(--card))',
                          color: isSelected ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))',
                        }}
                      >
                        {opt.icon}
                      </div>
                      <div className="flex-1">
                        <span className="font-bold text-xl" style={{ color: isSelected ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))' }}>
                          {opt.label}
                        </span>
                        <div className="text-base mt-0.5" style={{ color: 'hsl(var(--foreground))' }}>{opt.desc}</div>
                      </div>
                      {isSelected && <Check className="w-8 h-8 flex-shrink-0" style={{ color: 'hsl(var(--muted-foreground))' }} />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ─── STEP 3: Zone / Location ─── */}
          {step === 3 && (
            <motion.div
              key="step-3"
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
                {stepTitles[3]}
              </h2>
              <motion.p
                className="text-center text-base mb-3"
                style={{ color: 'hsl(var(--foreground))' }}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
              >
                Ask a grown-up to help. Tap your state to see your plan, or skip this.
              </motion.p>

              <FindMyStateButton
                className="mb-3"
                onFound={found => {
                  setSelectedState(found.state);
                  setHardinessZone(found.zone);
                  setHardinessSubZone(found.subZone);
                  setWeatherLocation(found.weatherLocation);
                  setShowStateDropdown(false);
                  handleFinish(found.zone, found.subZone, found.state, found.weatherLocation);
                }}
              />

              {/* State selector */}
              <div className="relative mb-4">
                <button
                  onClick={() => setShowStateDropdown(!showStateDropdown)}
                  className="w-full flex items-center justify-between p-4 rounded-xl transition-all"
                  style={{
                    background: selectedState ? 'hsl(var(--card))' : 'hsl(var(--card))',
                    border: `2px solid ${selectedState ? 'hsl(var(--primary) / 0.45)' : 'hsl(var(--border))'}`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5" style={{ color: selectedState ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))' }} />
                    <span className="text-lg" style={{ color: selectedState ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))' }}>
                      {selectedState || 'Tap to pick your state'}
                    </span>
                  </div>
                  {selectedState && hardinessZone && (
                    <span className="text-xs font-body px-2 py-1 rounded" style={{ background: 'hsl(var(--secondary) / 0.15)', color: 'hsl(var(--muted-foreground))' }}>
                      Zone {hardinessZone}{hardinessSubZone || ''}
                    </span>
                  )}
                </button>

                {showStateDropdown && (
                  <div
                    className="relative w-full mt-2 rounded-xl overflow-hidden"
                    style={{
                      background: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      maxHeight: '240px',
                    }}
                  >
                    <div className="sticky top-0 p-2" style={{ background: 'hsl(var(--card))' }}>
                      <div className="flex items-center gap-2">
                        <input
                          value={stateSearch}
                          onChange={e => setStateSearch(e.target.value)}
                          placeholder="Type your state"
                          aria-label="Type your state"
                          autoFocus
                          className="flex-1 px-3 py-3 rounded-lg text-base"
                          style={{
                            background: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            color: 'hsl(var(--foreground))',
                            outline: 'none',
                          }}
                        />
                        <button
                          onClick={() => { setShowStateDropdown(false); setStateSearch(''); }}
                          aria-label="Close"
                          className="p-3 rounded"
                          style={{ color: 'hsl(var(--foreground))' }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="overflow-y-auto" style={{ maxHeight: '180px' }}>
                      {filteredStates.map(state => {
                        const zoneData = STATE_HARDINESS_ZONES[state];
                        return (
                          <button
                            key={state}
                            onClick={() => {
                              const area = state === selectedState ? weatherLocation : null;
                              setWeatherLocation(area);
                              setSelectedState(state);
                              if (zoneData) {
                                setHardinessZone(zoneData.zone);
                                setHardinessSubZone(zoneData.subZone || null);
                              }
                              setShowStateDropdown(false);
                              setStateSearch('');
                              handleFinish(zoneData?.zone ?? null, zoneData?.subZone || null, state, area);
                            }}
                            className="w-full flex items-center justify-between px-4 py-3 min-h-11 text-left text-base transition-colors"
                            style={{
                              color: 'hsl(var(--foreground))',
                              borderBottom: '1px solid hsl(var(--border))',
                            }}
                          >
                            <span>{state}</span>
                            {zoneData && (
                              <span className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
                                Zone {zoneData.zone}{zoneData.subZone || ''}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Skip note */}
              <p className="text-center text-base mt-4" style={{ color: 'hsl(var(--foreground))' }}>
                Picking your state opens your plan.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation buttons */}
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
          {step >= 2 && <motion.button
            onClick={handleNext}
            disabled={!canAdvance}
            className="flex flex-1 max-w-xs ml-auto items-center justify-center gap-2 px-8 py-3 min-h-11 rounded-xl font-bold text-lg transition-all duration-300"
            style={{
              background: canAdvance
                ? 'hsl(var(--primary))'
                : 'hsl(var(--card))',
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
            {step === 3 ? 'Skip and make my plan' : 'Next'}
            <motion.span
              animate={canAdvance ? { x: [0, 4, 0] } : {}}
              transition={{ duration: 1.2, repeat: 0, ease: 'easeInOut' }}
            >
              <ArrowRight className="w-6 h-6" />
            </motion.span>
          </motion.button>}
          </div>

          {!canAdvance && step === 2 && (
            <p className="text-base" style={{ color: 'hsl(var(--foreground))' }}>
              {step === 2 ? 'Pick at least one to keep going.' : 'Pick one to keep going.'}
            </p>
          )}

          {/* Skip straight to studio */}
          <button
            onClick={() => navigate('/crop-oracle')}
            className="text-base underline underline-offset-4 py-3 mt-2"
            style={{ color: 'hsl(var(--foreground))' }}
          >
            Skip the questions →
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudioIntake;
