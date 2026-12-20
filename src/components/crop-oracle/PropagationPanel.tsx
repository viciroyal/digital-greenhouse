import { useState, useMemo } from 'react';
import EcoParadigmCard from '@/components/community/EcoParadigmCard';
import GACommunityResources from '@/components/community/GACommunityResources';
import PropagationReadiness from '@/components/crop-oracle/PropagationReadiness';
import { Picture, type PictureName } from '@/components/layout/gardenPictures';
import { OpenCloseButton, PictureButton, PictureLine } from '@/components/layout/toolParts';

interface PropagationPanelProps {
  zoneColor: string;
  zoneName: string;
  environment?: string;
  hardinessZone?: number | null;
}

/* ─── Last frost date approximations by USDA zone (month, day) ─── */
const LAST_FROST_BY_ZONE: Record<number, { month: number; day: number; label: string }> = {
  3:  { month: 5, day: 15, label: 'May 15' },
  4:  { month: 5, day: 1,  label: 'May 1' },
  5:  { month: 4, day: 15, label: 'Apr 15' },
  6:  { month: 4, day: 1,  label: 'Apr 1' },
  7:  { month: 3, day: 15, label: 'Mar 15' },
  8:  { month: 3, day: 1,  label: 'Mar 1' },
  9:  { month: 2, day: 15, label: 'Feb 15' },
  10: { month: 1, day: 31, label: 'Jan 31' },
  11: { month: 1, day: 1,  label: 'Year-round' },
  12: { month: 1, day: 1,  label: 'Year-round' },
  13: { month: 1, day: 1,  label: 'Year-round' },
};

/* ─── First frost date approximations by USDA zone (month, day) ─── */
const FIRST_FROST_BY_ZONE: Record<number, { month: number; day: number; label: string }> = {
  3:  { month: 9, day: 15, label: 'Sep 15' },
  4:  { month: 10, day: 1,  label: 'Oct 1' },
  5:  { month: 10, day: 15, label: 'Oct 15' },
  6:  { month: 11, day: 1,  label: 'Nov 1' },
  7:  { month: 11, day: 15, label: 'Nov 15' },
  8:  { month: 11, day: 15, label: 'Nov 15' },
  9:  { month: 12, day: 1,  label: 'Dec 1' },
  10: { month: 12, day: 15, label: 'Dec 15' },
  11: { month: 12, day: 31, label: 'Year-round' },
  12: { month: 12, day: 31, label: 'Year-round' },
  13: { month: 12, day: 31, label: 'Year-round' },
};

/* ─── Weeks before the last frost to start seeds indoors. Numbers are the working values. ─── */
const SEED_TIMING = [
  { crop: 'Peppers and eggplant', weeksBefore: 10, icon: '🫑', tray: '50-cell', category: 'warm' },
  { crop: 'Tomatoes', weeksBefore: 8, icon: '🍅', tray: '50-cell', category: 'warm' },
  { crop: 'Broccoli and cabbage', weeksBefore: 8, icon: '🥦', tray: '72-cell', category: 'cool' },
  { crop: 'Lettuce and greens', weeksBefore: 6, icon: '🥬', tray: '72-cell', category: 'cool' },
  { crop: 'Squash and cucumbers', weeksBefore: 4, icon: '🥒', tray: '50-cell', category: 'warm' },
  { crop: 'Herbs (basil, cilantro)', weeksBefore: 6, icon: '🌿', tray: '72-cell', category: 'warm' },
  { crop: 'Onions and leeks', weeksBefore: 12, icon: '🧅', tray: '128-cell', category: 'cool' },
  { crop: 'Flowers', weeksBefore: 8, icon: '🌸', tray: '128-cell', category: 'warm' },
];

/* ─── Weeks before the first frost for fall and winter plants ─── */
const FALL_TIMING = [
  { crop: 'Garlic (hardneck)', weeksBefore: 4, icon: '🧄', method: 'Plant cloves in the ground', note: 'Plant 4–6 weeks before first frost, 4 inches deep. Cover with thick mulch.' },
  { crop: 'Crimson clover (cover plant)', weeksBefore: 6, icon: '🌾', method: 'Scatter seed', note: 'Sow 6–8 weeks before frost. Adds nitrogen and protects soil.' },
  { crop: 'Winter rye (cover plant)', weeksBefore: 4, icon: '🌿', method: 'Scatter seed', note: 'Holds plant food in the soil. Stops soil washing away in winter.' },
  { crop: 'Kale and collards for fall', weeksBefore: 12, icon: '🥬', method: '72-cell tray, then plant outside', note: 'Start indoors 12 weeks before frost. Move outside at 8 weeks.' },
  { crop: 'Fall lettuce and greens', weeksBefore: 8, icon: '🥗', method: '72-cell tray or seeds in the ground', note: 'Plant a few more every 2 weeks to keep picking.' },
  { crop: 'Onions that stay over winter', weeksBefore: 8, icon: '🧅', method: '128-cell tray or small bulbs', note: 'Plant 8 weeks before frost for spring bulbs.' },
  { crop: 'Daikon radish', weeksBefore: 6, icon: '🥕', method: 'Seeds in the ground', note: 'Its long root loosens hard soil. Frost kills it, so it does not need pulling.' },
  { crop: 'Fava beans', weeksBefore: 4, icon: '🫘', method: 'Seeds in the ground', note: 'Lives through cold down to 10°F. Adds nitrogen. Tops and beans can be eaten.' },
  { crop: 'Austrian winter peas', weeksBefore: 6, icon: '🟢', method: 'Seeds in the ground', note: 'Sow 6–8 weeks before frost. Adds nitrogen. Coat the seed with rhizobium, a helpful bacteria, first.' },
  { crop: 'Hairy vetch', weeksBefore: 6, icon: '🌱', method: 'Scatter seed', note: 'Adds up to 200 lb of nitrogen per acre. Mix with winter rye. Mow in spring.' },
];

const TRAY_SIZES = [
  { cells: 50, label: '50-cell tray', cellSize: '2 inches × 2 inches', bestFor: 'Big plants: tomatoes, peppers, eggplant, squash.', weeksInTray: '4–6 weeks', rootDepth: 'Plants with deep roots' },
  { cells: 72, label: '72-cell tray', cellSize: '1.5 inches × 1.5 inches', bestFor: 'Most plants: cabbage family, herbs, lettuce, chard.', weeksInTray: '3–5 weeks', rootDepth: 'Plants with medium roots' },
  { cells: 128, label: '128-cell tray', cellSize: '1 inch × 1 inch', bestFor: 'Tiny starts: onions, leeks, flowers. Good for pots and windowsills.', weeksInTray: '2–4 weeks', rootDepth: 'Plants with shallow roots' },
];

const GERMINATION_MIX = {
  name: 'Seed-starting mix',
  note: 'Use a clean, fine mix with little plant food. Too much food can make seedlings rot.',
  recipe: [
    { part: '2 parts', ingredient: 'Coco Coir (fine)', purpose: 'Coconut fiber. Holds water without packing down.' },
    { part: '1 part', ingredient: 'Perlite (#3 grade)', purpose: 'Light white bits. They let air and water through.' },
    { part: '1 part', ingredient: 'Vermiculite (fine)', purpose: 'Holds water near the seed.' },
    { part: '¼ part', ingredient: 'Worm Castings (sifted)', purpose: 'Worm droppings. A gentle food.' },
    { part: '1 tbsp/gal', ingredient: 'Mycorrhizal Inoculant', purpose: 'Helpful fungi for roots.' },
  ],
  doNot: 'Do not use garden compost, potting soil or strong plant food to start seeds. Give no fertilizer until the first true leaves.',
};

const PROPAGATION_STEPS: { label: string; desc: string; picture: PictureName }[] = [
  { label: 'Mix and wet', picture: 'mix', desc: 'Use a fine seed-starting mix. Wet it until it holds its shape when squeezed, with no dripping. Do not use garden soil or heavy compost.' },
  { label: 'Plant the seed', picture: 'propagation', desc: 'Plant a seed 2 times as deep as the seed is wide. Press tiny seeds, such as lettuce and basil, onto the top.' },
  { label: 'Cover and keep warm', picture: 'goods', desc: 'Put a clear cover on the tray. Keep 70–80°F for warm plants, such as peppers and tomatoes. Keep 60–70°F for cool plants, such as cabbage.' },
  { label: 'Give light', picture: 'learn', desc: 'Take the cover off at the first sprout. Give 14–16 hours of light. Keep the light 2–4 inches above the seedlings.' },
  { label: 'Get used to outside', picture: 'outside', desc: 'Start 7–10 days before planting outside. Put trays outside for 2 hours. Add more time each day.' },
  { label: 'Plant outside', picture: 'plant', desc: 'Water the tray 1 hour before. Plant in the evening or on a cloudy day. Bury tomatoes up to their first true leaves.' },
];

const SEED_SOURCES = [
  { name: 'Baker Creek Heirloom', type: 'Heirloom seeds', note: 'Rare kinds. Not genetically modified.' },
  { name: 'Johnny\'s Selected Seeds', type: 'Organic and farm seeds', note: 'Tested for how well they grow.' },
  { name: 'High Mowing Organic', type: 'All organic', note: 'Kinds suited to the Northeast.' },
  { name: 'Seed Savers Exchange', type: 'Old family seeds', note: 'Works to keep old kinds alive.' },
  { name: 'Southern Exposure', type: 'Seeds for hot places', note: 'Kinds suited to the South.' },
  { name: 'Local Seed Library', type: 'Community', note: 'Seeds from near you, shared for free.' },
];

const TIPS = [
  'A heat mat under the tray can make warm-plant seeds sprout 30–50% faster.',
  'Label every tray: plant kind, date planted, date to plant outside.',
  'Water from below so seedlings do not rot.',
  'Keep 1 seedling in each cell once the first true leaves show.',
  'After the 2nd set of true leaves, feed with fish plant food at ¼ strength.',
  'Keep a notebook. Write how many seeds sprout.',
];

type Timing = { crop: string; icon: string; weeksBefore: number; startLabel: string; daysUntil: number; status: 'passed' | 'now' | 'soon' | 'upcoming'; tray?: string; method?: string; note?: string };
const statusWords = (t: Timing) => t.status === 'now' ? 'Start now' : t.status === 'soon' ? 'Coming soon' : t.status === 'passed' ? 'This time has passed' : `${t.daysUntil} days away`;

function TimingList({ timings, frost }: { timings: Timing[]; frost: string }) {
  return <ul className="space-y-2">
    {timings.map(t => <li key={t.crop} className={`space-y-1 rounded-xl border p-3 ${t.status === 'now' ? 'border-primary bg-secondary' : 'border-border'}`}>
      <p className="font-semibold"><span aria-hidden="true">{t.icon} </span>{t.crop}</p>
      <p>Start about {t.startLabel}. <strong>{statusWords(t)}.</strong></p>
      <p>{t.weeksBefore} weeks before the {frost} frost. {t.tray ? `Use a ${t.tray} tray.` : `${t.method}.`}</p>
      {t.note && <p>{t.note}</p>}
    </li>)}
  </ul>;
}

const PropagationPanel = ({ zoneColor, environment, hardinessZone }: PropagationPanelProps) => {
  const [open, setOpen] = useState(true);
  const defaultTray = environment === 'pot' ? 2 : (environment === 'farm' || environment === 'high-tunnel') ? 0 : 1;
  const [selectedTray, setSelectedTray] = useState(defaultTray);

  /* ─── Compute seed starting dates from frost date ─── */
  const frostData = useMemo(() => {
    if (!hardinessZone) return null;
    const baseZone = Math.floor(hardinessZone);
    const frost = LAST_FROST_BY_ZONE[baseZone];
    if (!frost) return null;

    const currentYear = new Date().getFullYear();
    const lastFrostDate = new Date(currentYear, frost.month - 1, frost.day);

    const timings = SEED_TIMING.map(entry => {
      const startDate = new Date(lastFrostDate);
      startDate.setDate(startDate.getDate() - entry.weeksBefore * 7);
      const now = new Date();
      const daysUntil = Math.ceil((startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      return {
        ...entry,
        startDate,
        startLabel: startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        daysUntil,
        status: daysUntil < -14 ? 'passed' as const : daysUntil < 0 ? 'now' as const : daysUntil <= 14 ? 'soon' as const : 'upcoming' as const,
      };
    }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    return { frostLabel: frost.label, lastFrostDate, timings };
  }, [hardinessZone]);

  /* ─── Compute fall/winter crop dates from first frost date ─── */
  const fallData = useMemo(() => {
    if (!hardinessZone) return null;
    const baseZone = Math.floor(hardinessZone);
    const frost = FIRST_FROST_BY_ZONE[baseZone];
    if (!frost) return null;

    const currentYear = new Date().getFullYear();
    const firstFrostDate = new Date(currentYear, frost.month - 1, frost.day);
    const now = new Date();

    const timings = FALL_TIMING.map(entry => {
      const startDate = new Date(firstFrostDate);
      startDate.setDate(startDate.getDate() - entry.weeksBefore * 7);
      const daysUntil = Math.ceil((startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      return {
        ...entry,
        startDate,
        startLabel: startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        daysUntil,
        status: daysUntil < -14 ? 'passed' as const : daysUntil < 0 ? 'now' as const : daysUntil <= 14 ? 'soon' as const : 'upcoming' as const,
      };
    }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    return { frostLabel: frost.label, firstFrostDate, timings };
  }, [hardinessZone]);

  const zone = hardinessZone ? Math.floor(hardinessZone) : null;
  const tray = TRAY_SIZES[selectedTray];

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 text-base leading-relaxed">
      <OpenCloseButton open={open} name="seed-starting details" onClick={() => setOpen(!open)} />
      {open && <div className="space-y-6">
        <section aria-label="Choose a tray size" className="space-y-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="goods" />Choose a tray size</h5>
          <p>A seed tray has many small cups. Each cup is called a cell.</p>
          <div className="flex flex-wrap gap-2">
            {TRAY_SIZES.map((item, i) => <PictureButton key={item.cells} picture="propagation" chosen={selectedTray === i} onClick={() => setSelectedTray(i)}>{item.label}</PictureButton>)}
          </div>
          <ul className="space-y-1 rounded-xl bg-secondary p-3">
            <li><strong>Cell size:</strong> {tray.cellSize}</li>
            <li><strong>Good for:</strong> {tray.bestFor}</li>
            <li><strong>Time in the tray:</strong> {tray.weeksInTray}</li>
            <li><strong>Roots:</strong> {tray.rootDepth}</li>
          </ul>
        </section>

        {frostData && <section aria-label="When to start seeds indoors" className="space-y-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="calendar" />When to start seeds indoors</h5>
          <p>Last frost in zone {zone}: about {frostData.frostLabel}. Dates are estimates. Check your local frost dates.</p>
          <TimingList timings={frostData.timings} frost="last" />
        </section>}

        {fallData && <section aria-label="When to plant for fall and winter" className="space-y-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="calendar" />When to plant for fall and winter</h5>
          <p>First frost in zone {zone}: about {fallData.frostLabel}. Count back from the first frost.</p>
          <TimingList timings={fallData.timings} frost="first" />
        </section>}

        {!frostData && <PictureLine picture="details" className="rounded-xl border border-border p-3">Choose your growing zone to see seed-starting dates.</PictureLine>}

        <section aria-label="Six steps to start seeds" className="space-y-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="steps" />Six steps to start seeds</h5>
          <p>True leaves are the leaves that come after the first two seed leaves.</p>
          <ol className="space-y-2">
            {PROPAGATION_STEPS.map((s, i) => <li key={s.label} className="flex items-start gap-3 rounded-xl border border-border p-3">
              <Picture name={s.picture} className="mt-1 h-6 w-6" />
              <div><p className="font-semibold">{i + 1}. {s.label}</p><p>{s.desc}</p></div>
            </li>)}
          </ol>
        </section>

        <section aria-label={GERMINATION_MIX.name} className="space-y-3 rounded-xl border border-border p-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="mix" />{GERMINATION_MIX.name}</h5>
          <p>{GERMINATION_MIX.note}</p>
          <ul className="space-y-2">
            {GERMINATION_MIX.recipe.map(r => <li key={r.ingredient} className="rounded-xl bg-secondary p-3"><p className="font-semibold">{r.part} of {r.ingredient}</p><p>{r.purpose}</p></li>)}
          </ul>
          <PictureLine picture="grownup" className="font-semibold">{GERMINATION_MIX.doNot}</PictureLine>
        </section>

        <section aria-label="Places to get seeds" className="space-y-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="shop" />Places to get seeds</h5>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SEED_SOURCES.map(src => <li key={src.name} className="rounded-xl border border-border p-3"><p className="font-semibold">{src.name}</p><p>{src.type}</p><p>{src.note}</p></li>)}
          </ul>
        </section>

        <section aria-label="Good to know" className="space-y-2 rounded-xl border border-border p-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="learn" />Good to know</h5>
          <ul className="list-disc space-y-1 pl-6">{TIPS.map(tip => <li key={tip}>{tip}</li>)}</ul>
        </section>

        <PropagationReadiness zoneColor={zoneColor} />
        <EcoParadigmCard variant="inline" />
        <GACommunityResources variant="compact" />
      </div>}
    </div>
  );
};

export default PropagationPanel;
