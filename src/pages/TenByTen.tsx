import PageHeader from '@/components/layout/PageHeader';
import TaskDialog from '@/components/layout/TaskDialog';
import { useSceneTask } from '@/components/layout/useSceneTask';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sun, CloudSun, Sprout, ShoppingCart, Leaf } from 'lucide-react';
import collectivelySustainable from '@/assets/collectively-sustainable.png';
import ZoneSelector from '@/components/ten-by-ten/ZoneSelector';
import { STATE_HARDINESS_ZONES } from '@/data/stateHardinessZones';

/* ─── DATA ─── */

const SOIL_MATERIALS = [
  { name: 'Sphagnum Peat Moss', brand: 'Majestic Earth', desc: '3CF Organic Peat Moss — Moisture control', qty: 6, price: 23.98 },
  { name: 'Cow Manure', brand: 'Black Kow', desc: 'Premium 1 Cubic Foot Organic Manure — Provides organic nutrients', qty: 8, price: 6.48 },
  { name: 'Perlite', brand: 'Viagrow', desc: '1-Pack Horticultural 4 cu.ft / 113 liters — Drainage and aeration', qty: 2, price: 36.67 },
];

type PlantingPlan = { crop: string; spacing: string; plants: string; note?: string };
type SeasonOption = { season: string; plans: PlantingPlan[] };
type SunOption = { id: 'full' | 'partial'; label: string; icon: React.ReactNode; options: SeasonOption[] };

const SUN_OPTIONS: SunOption[] = [
  {
    id: 'full', label: 'Full Sun', icon: <Sun className="w-6 h-6" />,
    options: [
      { season: 'Spring Planting', plans: [
        { crop: 'Sweet Potato Slips', spacing: '12–18"', plants: '~20 plants' },
        { crop: 'Tomatoes (Roma)', spacing: '18–24"', plants: '~16 plants', note: 'Staked/trellised, north side' },
        { crop: 'Beans (Bush)', spacing: '4–6"', plants: '~20 plants' },
      ]},
      { season: 'Fall Planting', plans: [
        { crop: 'Collard Greens', spacing: '18"', plants: '~20 plants' },
        { crop: 'Cabbage', spacing: '18"', plants: '~20 plants' },
        { crop: 'Peas', spacing: '3–4"', plants: '~40 plants' },
      ]},
    ],
  },
  {
    id: 'partial', label: 'Partial Sun', icon: <CloudSun className="w-6 h-6" />,
    options: [
      { season: 'Spring Planting', plans: [
        { crop: 'Collard Greens', spacing: '18"', plants: '~20 plants' },
        { crop: 'Kale', spacing: '12–18"', plants: '~20 plants' },
        { crop: 'Beets', spacing: '3–4"', plants: '~40 plants' },
      ]},
      { season: 'Fall Planting', plans: [
        { crop: 'Lettuce', spacing: '8–10"', plants: '~24 plants' },
        { crop: 'Cabbage', spacing: '18"', plants: '~20 plants' },
        { crop: 'Carrots', spacing: '2–3"', plants: '~40 plants' },
      ]},
    ],
  },
];

/* ─── SUB-COMPONENTS ─── */

const MaterialCard = ({ mat }: { mat: typeof SOIL_MATERIALS[0] }) => (
  <div className="rounded-xl p-4 flex items-start gap-4" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
    <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg" style={{ background: 'hsl(var(--secondary) / 0.12)', color: 'hsl(var(--muted-foreground))' }}>
      ×{mat.qty}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="font-semibold text-sm" style={{ color: 'hsl(var(--foreground))' }}>{mat.name}</span>
        <span className="text-xs font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>{mat.brand}</span>
      </div>
      <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))' }}>{mat.desc}</p>
      <p className="text-sm font-body mt-2" style={{ color: 'hsl(var(--muted-foreground))' }}>${mat.price.toFixed(2)} each</p>
    </div>
  </div>
);

const PlantingTable = ({ plans }: { plans: PlantingPlan[] }) => (
  <div className="rounded-xl overflow-hidden" style={{ border: '1px solid hsl(var(--border))' }}>
    {plans.map((p, i) => (
      <div key={i} className="flex items-center gap-3 px-4 py-3" style={{ background: i % 2 === 0 ? 'hsl(var(--card))' : 'hsl(var(--card))', borderBottom: i < plans.length - 1 ? '1px solid hsl(var(--border))' : 'none' }}>
        <div className="w-28 flex-shrink-0">
          <span className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{p.crop}</span>
        </div>
        <div className="flex-1">
          <span className="text-sm font-body" style={{ color: 'hsl(var(--foreground))' }}>{p.spacing} apart</span>
          <span className="text-xs ml-2" style={{ color: 'hsl(var(--muted-foreground))' }}>· {p.plants}</span>
          {p.note && <p className="text-sm mt-0.5 italic" style={{ color: 'hsl(var(--muted-foreground))' }}>{p.note}</p>}
        </div>
      </div>
    ))}
  </div>
);

/* ─── PAGE ─── */

const TenByTen = () => {
  const navigate = useNavigate();
  const [seasonOption, setSeasonOption] = useState(0);
  const [selectedSun, setSelectedSun] = useState<'full' | 'partial' | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);

  const [task, setTask] = useSceneTask(['sun', 'plants', 'supplies', 'zone']);
  const totalCost = SOIL_MATERIALS.reduce((sum, m) => sum + m.price * m.qty, 0);
  const activeSun = SUN_OPTIONS.find(s => s.id === selectedSun);

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: 'hsl(var(--background))' }}>
      <PageHeader
        title="10 × 10"
        icon={<Sprout className="w-5 h-5" style={{ color: 'hsl(var(--muted-foreground))' }} aria-hidden="true" />}
        onBack={() => navigate(-1)}
      />

      <div className="scene-shell">
        <div className="scene-workspace">
          <h1 className="text-2xl font-bubble text-center">10 × 10</h1>
          <div className="scene-empty">
            <img src={collectivelySustainable} alt="Collectively Sustainable" className="w-20" style={{mixBlendMode:'screen'}} />
            <p className="text-xl font-bubble">A garden the size of a small room</p>
            <p className="text-base">{activeSun ? activeSun.label + ' · Choose Plants to see your planting options.' : 'Choose your sunshine to see what to plant.'}</p>
            <button className="scene-button" onClick={() => setTask(activeSun ? 'plants' : 'sun')}>{activeSun ? 'See planting options' : 'Choose sunshine'}</button>
            <button className="scene-button" onClick={() => navigate('/crop-oracle')}>Make my own garden plan</button>
          </div>
          <nav aria-label="10 by 10 actions" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {([['sun','Sunshine'],['plants','Plants'],['supplies','Shopping list'],['zone','Growing zone']] as const).map(([key,label]) => <button key={key} className="scene-button" onClick={() => setTask(key)}>{label}</button>)}
          </nav>
        </div>
        <TaskDialog open={!!task} title={{sun:'How much sunshine?',plants:'What to plant',supplies:'What to buy',zone:'Growing zone'}[task || ''] || '10 × 10'} onClose={() => setTask(null)}>
        <div hidden={task !== 'sun'}>
        {/* ═══ SUN SELECTION ═══ */}
        <motion.section initial={false} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Leaf className="w-4 h-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
            <h2 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))' }}>How much sunshine?</h2>
          </div>
          {selectedState && (
            <p className="text-sm font-body mb-4" style={{ color: 'hsl(var(--muted-foreground))' }}>
              ✦ Your zone: {STATE_HARDINESS_ZONES[selectedState]?.label}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            {SUN_OPTIONS.map(opt => {
              const isActive = selectedSun === opt.id;
              return (
                <button key={opt.id} onClick={() => setSelectedSun(opt.id)} className="flex flex-col items-center gap-2 p-5 min-h-24 rounded-2xl transition-all duration-300" style={{ background: isActive ? 'hsl(var(--card))' : 'hsl(var(--card))', border: `2px solid ${isActive ? 'hsl(var(--primary) / 0.45)' : 'hsl(var(--border))'}`, boxShadow: isActive ? '0 0 20px hsl(var(--foreground) / 0.06)' : 'none', color: isActive ? 'hsl(var(--muted-foreground))' : 'hsl(var(--muted-foreground))' }}>
                  {opt.icon}
                  <span className="text-lg font-bold" style={{ color: isActive ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))' }}>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </motion.section>

        </div><div hidden={task !== 'plants'}>
        {/* ═══ PLANTING OPTIONS ═══ */}
        <AnimatePresence mode="wait">
          {activeSun && (
            <motion.section key={activeSun.id} initial={false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              <div className="flex gap-2 mb-4">{activeSun.options.map((opt,index) => <button key={opt.season} className="scene-button" aria-pressed={seasonOption === index} onClick={() => setSeasonOption(index)}>{opt.season}</button>)}</div>
              {activeSun.options.map((opt, idx) => (
                <div key={idx} hidden={seasonOption !== idx} className="mb-8">
                  <h3 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: 'hsl(var(--foreground))' }}>
                    <span className="text-sm font-body px-2 py-0.5 rounded-full" style={{ background: 'hsl(var(--secondary) / 0.15)', color: 'hsl(var(--foreground))' }}>
                      Option {selectedSun === 'full' ? 1 : 2}-{idx === 0 ? 'a' : 'b'}
                    </span>
                    {opt.season}
                  </h3>
                  <PlantingTable plans={opt.plans} />
                </div>
              ))}
            </motion.section>
          )}
        </AnimatePresence>

        {/* Prompt if nothing selected */}
        {!selectedSun && (
          <p className="text-center text-base mt-4" style={{ color: 'hsl(var(--foreground))' }}>
            Tap one to see what to plant.
          </p>
        )}

        </div><div hidden={task !== 'supplies'}>
        {/* ═══ SOIL MATERIALS ═══ */}
        <motion.section initial={false} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="w-4 h-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
            <h2 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))' }}>What to buy (for grown-ups)</h2>
          </div>
          <div className="grid gap-3">
            {SOIL_MATERIALS.map((mat, i) => <MaterialCard key={i} mat={mat} />)}
          </div>
          <div className="mt-4 rounded-xl px-4 py-3 flex items-center justify-between" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--primary) / 0.45)' }}>
            <span className="text-xs font-body uppercase tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>Estimated Total</span>
            <span className="text-lg font-bold font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>${totalCost.toFixed(2)}</span>
          </div>
        </motion.section>


        </div><div hidden={task !== 'zone'}>
        {/* ═══ ZONE SELECTOR ═══ */}
        <ZoneSelector selectedState={selectedState} onStateChange={setSelectedState} />
        </div></TaskDialog>

      </div>
    </div>
  );
};

export default TenByTen;
