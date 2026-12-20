import { useState, useMemo } from 'react';
import { OpenCloseButton, PictureButton, PictureLine } from '@/components/layout/toolParts';

/* Hole sizes, fill shares and amounts are the working numbers. Only the words around them are plain. */
interface LayerProtocol {
  layer: string;
  emoji: string;
  label: string;
  holeWidth: number;   // feet
  holeDepth: number;   // feet
  backfillRatio: { native: number; amendment: number };
  soilRecipe: { ingredient: string; amount: string; purpose: string }[];
  tips: string;
  minContainerGal: number | null;
}

const LAYER_PROTOCOLS: LayerProtocol[] = [
  { layer: 'Canopy', emoji: '🌳', label: 'Tall tree (fruit or nut)', holeWidth: 3, holeDepth: 2, backfillRatio: { native: 70, amendment: 30 },
    soilRecipe: [
      { ingredient: 'Aged Compost', amount: '5 gal', purpose: 'Feeds the life in the soil.' },
      { ingredient: 'Mycorrhizal Inoculant', amount: '2 tbsp', purpose: 'Helpful fungi for roots. Put it right on the roots.' },
      { ingredient: 'Biochar (charged)', amount: '1 gal', purpose: 'Charcoal made for soil. It holds water and soil life.' },
      { ingredient: 'Rock Phosphate', amount: '1 cup', purpose: 'Helps roots and fruit get started.' },
      { ingredient: 'Kelp Meal', amount: '½ cup', purpose: 'Dried seaweed. Adds minerals plants need in small amounts.' },
    ],
    tips: 'Dig wide, not deep. Make the hole 3 times as wide as the root ball. Scratch the sides of the hole so roots can push through. Fill with 70% soil from the hole. Water deeply. Mulch 4–6 inches, out to the edge of the branches.',
    minContainerGal: 25 },
  { layer: 'Understory', emoji: '🫐', label: 'Bush or small tree (berries)', holeWidth: 2, holeDepth: 1.5, backfillRatio: { native: 60, amendment: 40 },
    soilRecipe: [
      { ingredient: 'Compost', amount: '3 gal', purpose: 'Feeds soil life and loosens soil.' },
      { ingredient: 'Worm Castings', amount: '1 qt', purpose: 'Worm droppings. A gentle plant food.' },
      { ingredient: 'Mycorrhizal Inoculant', amount: '1 tbsp', purpose: 'Helpful fungi that link roots.' },
      { ingredient: 'Sulfur (for blueberries)', amount: '½ cup', purpose: 'Makes soil more acid, to pH 4.5–5.5. Use only if a soil test shows the need.' },
      { ingredient: 'Pine Bark Mulch', amount: '2 gal', purpose: 'Slowly makes soil more acid. Feeds fungi.' },
    ],
    tips: 'Fallen leaves from tall trees help these bushes. Plant at the edge of the tall tree’s branches, not right under it. Blueberries need acid soil. Test the soil pH first.',
    minContainerGal: 15 },
  { layer: 'Nitrogen Fixer', emoji: '🌿', label: 'Helper plant that adds nitrogen', holeWidth: 1.5, holeDepth: 1.5, backfillRatio: { native: 50, amendment: 50 },
    soilRecipe: [
      { ingredient: 'Compost', amount: '2 gal', purpose: 'Starts soil life.' },
      { ingredient: 'Rhizobium Inoculant', amount: '1 tbsp', purpose: 'Helpful bacteria. They help roots take nitrogen from the air.' },
      { ingredient: 'Rock Dust (Azomite)', amount: '½ cup', purpose: 'Minerals plants need in small amounts.' },
    ],
    tips: 'These plants add nitrogen to the soil. Nitrogen is a plant food. Cut some branches and leave them on the soil as mulch. Plant 1 helper for every 2 to 3 food plants.',
    minContainerGal: 10 },
  { layer: 'Pollinator', emoji: '🌸', label: 'Flowers and herbs', holeWidth: 1, holeDepth: 1, backfillRatio: { native: 50, amendment: 50 },
    soilRecipe: [
      { ingredient: 'Compost', amount: '1 gal', purpose: 'A little food. Herbs like soil that is not rich.' },
      { ingredient: 'Sand / Perlite', amount: '1 qt', purpose: 'Helps water drain away.' },
      { ingredient: 'Worm Castings', amount: '1 cup', purpose: 'Worm droppings. A gentle plant food.' },
    ],
    tips: 'Many herbs and flowers like soil that drains well and is not rich. Lavender, rosemary and thyme grow well this way. Do not add too much.',
    minContainerGal: 3 },
  { layer: 'Root Layer', emoji: '🥕', label: 'Root plants', holeWidth: 1, holeDepth: 1.5, backfillRatio: { native: 40, amendment: 60 },
    soilRecipe: [
      { ingredient: 'Compost', amount: '2 gal', purpose: 'Loose soil so roots can grow.' },
      { ingredient: 'Sand', amount: '1 gal', purpose: 'Keeps soil from packing down.' },
      { ingredient: 'Wood Ash', amount: '¼ cup', purpose: 'Adds potassium, a plant food.' },
      { ingredient: 'Kelp Meal', amount: '¼ cup', purpose: 'Dried seaweed. Adds minerals.' },
    ],
    tips: 'Comfrey and daikon radish grow deep roots. Gardeners plant them between trees. Their deep roots may bring minerals up.',
    minContainerGal: 5 },
  { layer: 'Fungal Net', emoji: '🍄', label: 'Mushroom bed', holeWidth: 1, holeDepth: 0.5, backfillRatio: { native: 30, amendment: 70 },
    soilRecipe: [
      { ingredient: 'Hardwood Woodchips', amount: '3 gal', purpose: 'Food for fungi.' },
      { ingredient: 'Mushroom Spawn (King Stropharia)', amount: '1 qt', purpose: 'Starts the mushrooms growing.' },
      { ingredient: 'Aged Leaf Mold', amount: '2 gal', purpose: 'Old, crumbly leaves full of fungi.' },
      { ingredient: 'Cardboard (wetted)', amount: '2–3 layers', purpose: 'Holds water. Fungi grow on it.' },
    ],
    tips: 'Do not dig a hole. Make layers on top of the soil: woodchips, spawn, leaf mold, cardboard, then more woodchips. The fungi break mulch down into dark soil. Never eat a mushroom unless an expert says it is safe.',
    minContainerGal: null },
  { layer: 'Vine Layer', emoji: '🍇', label: 'Climbing vines', holeWidth: 1.5, holeDepth: 1.5, backfillRatio: { native: 60, amendment: 40 },
    soilRecipe: [
      { ingredient: 'Compost', amount: '3 gal', purpose: 'Rich food for fast growth.' },
      { ingredient: 'Mycorrhizal Inoculant', amount: '1 tbsp', purpose: 'Helpful fungi that link roots.' },
      { ingredient: 'Bone Meal', amount: '½ cup', purpose: 'Adds phosphorus, a plant food for fruit.' },
      { ingredient: 'Calcium (Gypsum)', amount: '½ cup', purpose: 'Helps stems grow strong.' },
    ],
    tips: 'Plant vines at the base of grown trees or on a strong frame. Kiwi and grape need strong support. Do not let them wrap around young trees. Passionflower grows fast. Frost can hurt it in zones colder than Zone 7.',
    minContainerGal: 15 },
];

/* ─── Custom Hole Calculator ─── */
interface HoleDimensions {
  width: number;
  depth: number;
}

function calcHoleVolumeCuFt(w: number, d: number): number {
  // Assume circular hole: π × (w/2)² × d
  return Math.PI * Math.pow(w / 2, 2) * d;
}

function calcHoleVolumeGal(w: number, d: number): number {
  return calcHoleVolumeCuFt(w, d) * 7.48; // 1 cu ft ≈ 7.48 gal
}

interface FoodForestHoleProtocolProps {
  zoneColor: string;
}

const FoodForestHoleProtocol = (_props: FoodForestHoleProtocolProps) => {
  const [expandedLayer, setExpandedLayer] = useState<string | null>(null);
  const [customHole, setCustomHole] = useState<HoleDimensions>({ width: 3, depth: 2 });
  const [showCalculator, setShowCalculator] = useState(false);

  const customVolume = useMemo(() => ({
    cuFt: calcHoleVolumeCuFt(customHole.width, customHole.depth),
    gal: calcHoleVolumeGal(customHole.width, customHole.depth),
  }), [customHole]);

  // Estimate backfill for a 70/30 split on the custom hole
  const customBackfill = useMemo(() => ({
    native: (customVolume.gal * 0.7).toFixed(1),
    amendment: (customVolume.gal * 0.3).toFixed(1),
  }), [customVolume]);

  const field = 'min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2';

  return (
    <div className="space-y-4 text-base leading-relaxed">
      <p>Each kind of plant needs a different hole and a different soil mix.</p>
      <p>Soil dug from the hole is called native soil. Things mixed into it are called additions.</p>

      <OpenCloseButton open={showCalculator} name="the hole size calculator" onClick={() => setShowCalculator(!showCalculator)} />
      {showCalculator && <div className="space-y-3 rounded-xl border border-border p-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1"><span>Hole width in feet</span>
            <input type="number" min={0.5} max={10} step={0.5} value={customHole.width} className={field}
              onChange={e => setCustomHole(prev => ({ ...prev, width: parseFloat(e.target.value) || 1 }))} /></label>
          <label className="block space-y-1"><span>Hole depth in feet</span>
            <input type="number" min={0.5} max={6} step={0.5} value={customHole.depth} className={field}
              onChange={e => setCustomHole(prev => ({ ...prev, depth: parseFloat(e.target.value) || 1 }))} /></label>
        </div>
        <ul className="space-y-1" role="status">
          <li>Space inside the hole: {customVolume.cuFt.toFixed(1)} cubic feet.</li>
          <li>That is about {customVolume.gal.toFixed(1)} gallons.</li>
          <li>To fill it with 70% native soil and 30% additions: {customBackfill.native} gallons of native soil and {customBackfill.amendment} gallons of additions.</li>
        </ul>
      </div>}

      <ul className="space-y-3">
        {LAYER_PROTOCOLS.map(layer => {
          const isExpanded = expandedLayer === layer.layer;
          const vol = calcHoleVolumeGal(layer.holeWidth, layer.holeDepth);
          return (
            <li key={layer.layer} className="space-y-3 rounded-xl border border-border p-3">
              <h5 className="text-lg font-semibold"><span aria-hidden="true">{layer.emoji} </span>{layer.label}</h5>
              <PictureLine picture="bed">Hole: {layer.holeWidth} feet wide and {layer.holeDepth} feet deep.</PictureLine>
              <PictureButton picture={isExpanded ? 'shut' : 'open'} aria-expanded={isExpanded} onClick={() => setExpandedLayer(isExpanded ? null : layer.layer)}>
                {isExpanded ? `Close ${layer.label} details` : `Open ${layer.label} details`}
              </PictureButton>
              {isExpanded && <div className="space-y-3">
                <PictureLine picture="hole">The hole holds about {vol.toFixed(1)} gallons.</PictureLine>
                <PictureLine picture="soil">Fill it with {layer.backfillRatio.native}% native soil and {layer.backfillRatio.amendment}% additions.</PictureLine>
                {layer.minContainerGal && <PictureLine picture="goods">Smallest pot: {layer.minContainerGal} gallons.</PictureLine>}
                <div>
                  <h6 className="font-semibold">What to mix in</h6>
                  <ul className="mt-1 space-y-2">
                    {layer.soilRecipe.map(r => <li key={r.ingredient} className="rounded-xl bg-secondary p-3">
                      <p className="font-semibold">{r.amount} of {r.ingredient}</p>
                      <p>{r.purpose}</p>
                    </li>)}
                  </ul>
                </div>
                <PictureLine picture="learn"><strong>How to plant: </strong>{layer.tips}</PictureLine>
              </div>}
            </li>
          );
        })}
      </ul>

      <div className="space-y-2 rounded-xl border border-border p-3">
        <h5 className="font-semibold">Why use soil from the hole</h5>
        <p>A tree planted in only rich mix may keep its roots in that small pocket.</p>
        <p>Using 60–70% native soil helps roots grow outward. Put additions in the top 6 inches.</p>
      </div>
    </div>
  );
};

export default FoodForestHoleProtocol;
