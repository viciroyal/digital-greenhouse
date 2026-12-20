import { useMemo, useState } from 'react';
import { Picture, type PictureName } from '@/components/layout/gardenPictures';
import { PictureButton, PictureLine } from '@/components/layout/toolParts';
import type { MasterCrop } from '@/hooks/useMasterCrops';
import { bugHelperInfo, simplePlantName } from './bugHelperInfo';

interface ScentCorridorPanelProps {
  frequencyHz: number;
  zoneColor: string;
  zoneName: string;
  chordCrops: (MasterCrop | null)[];
  allCrops: MasterCrop[];
  onSwapRequest?: (crop: MasterCrop) => void;
}

interface AromaticSpecies {
  crop: MasterCrop;
  tier: 'culinary' | 'pest' | 'fragrance';
  inRecipe: boolean;
}

const classifySpecies = (
  crop: MasterCrop,
  chordCropIds: Set<string>
): AromaticSpecies | null => {
  const note = (crop.library_note || '').toLowerCase();
  const category = (crop.category || '').toLowerCase();
  const role = (crop.guild_role || '').toLowerCase();

  let tier: 'culinary' | 'pest' | 'fragrance' | null = null;

  // Pest-Deterrent: library_note contains "Pest Barrier" OR guild_role = 'Sentinel'
  if (note.includes('pest barrier') || role === 'sentinel') {
    tier = 'pest';
  }
  // Culinary: library_note contains "Aromatic" (not "Pest") AND guild_role = 'Enhancer'
  else if (note.includes('aromatic') && !note.includes('pest') && role === 'enhancer') {
    tier = 'culinary';
  }
  // Fragrance: library_note contains "Fragrance" OR "Ground Cover" OR "Pollinator"
  else if (note.includes('fragrance') || note.includes('ground cover') || note.includes('pollinator')) {
    tier = 'fragrance';
  }
  // Fallback: category = 'Dye/Fiber/Aromatic'
  else if (category === 'dye/fiber/aromatic') {
    tier = 'fragrance';
  }

  if (!tier) return null;

  return {
    crop,
    tier,
    inRecipe: chordCropIds.has(crop.id),
  };
};

const TIERS = [
  { key: 'culinary' as const, label: 'Herbs with strong smells', picture: 'plants' as PictureName, description: 'Learn about herbs and their smells. Smells do not keep every bug away.' },
  { key: 'pest' as const, label: 'Plants to explore for garden protection', picture: 'scent' as PictureName, description: 'Read what we know. Ask a grown-up to check before you use any plant.' },
  { key: 'fragrance' as const, label: 'Flowers and other helpers', picture: 'garden' as PictureName, description: 'Some flowers bring helpful insects. Other plants help cover the soil.' },
];

const ScentCorridorPanel = ({ frequencyHz, chordCrops, allCrops }: ScentCorridorPanelProps) => {
  const [openTiers, setOpenTiers] = useState<Set<string>>(new Set(TIERS.map(t => t.key)));
  const [expandedTiers, setExpandedTiers] = useState<Set<string>>(new Set());
  const [learningIds, setLearningIds] = useState<Set<string>>(new Set());
  const toggle = (setter: typeof setOpenTiers, key: string) => setter(prev => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });
  const chordCropIds = useMemo(() => new Set(chordCrops.filter(Boolean).map(c => c!.id)), [chordCrops]);
  const aromatics = useMemo(() => allCrops
    .filter(c => c.frequency_hz === frequencyHz)
    .map(c => classifySpecies(c, chordCropIds))
    .filter((c): c is AromaticSpecies => c !== null), [allCrops, frequencyHz, chordCropIds]);

  return (
    <div className="rounded-2xl border border-border bg-background p-4 sm:p-6 space-y-6">
      <div className="space-y-2">
        <p className="font-semibold text-lg">Meet your garden helpers</p>
        <p className="text-base leading-relaxed">Some bugs help our garden. Helper plants do not keep every bug away.</p>
        <p>{aromatics.length} plants to explore. Learning about a plant does not add it to your garden.</p>
      </div>
      {TIERS.map(tier => {
        const items = aromatics.filter(a => a.tier === tier.key);
        const isOpen = openTiers.has(tier.key);
        const showAll = expandedTiers.has(tier.key);
        return (
          <section key={tier.key} aria-label={tier.label} className="rounded-xl border border-border p-3 sm:p-4">
            <h4>
              <button type="button" onClick={() => toggle(setOpenTiers, tier.key)} aria-expanded={isOpen}
                aria-controls={`bug-group-${tier.key}`} className="flex min-h-14 w-full items-center gap-3 text-left font-semibold text-lg">
                <Picture name={tier.picture} className="h-8 w-8 text-primary" />
                <span className="flex-1">{tier.label}</span>
                <Picture name={isOpen ? 'shut' : 'open'} /><span className="text-base font-normal">{isOpen ? 'Close' : 'Open'}</span>
              </button>
            </h4>
            <div id={`bug-group-${tier.key}`} hidden={!isOpen}>
              <p className="mb-4 text-base leading-relaxed">{tier.description}</p>
              {items.length === 0 ? <p>No helper plants in this group yet. Try another group.</p> : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {(showAll ? items : items.slice(0, 3)).map(item => {
                    const name = simplePlantName(item.crop);
                    const info = bugHelperInfo(item.crop.library_note);
                    const learning = learningIds.has(item.crop.id);
                    return (
                      <article key={item.crop.id} aria-label={name} className="rounded-xl border border-border bg-card p-4 space-y-3">
                        <Picture name={tier.picture} className="h-8 w-8 text-primary" />
                        <h5 className="text-xl font-semibold break-words">{name}</h5>
                        {item.inRecipe && <PictureLine picture="done" className="font-semibold">Already in your garden</PictureLine>}
                        <p className="text-base leading-relaxed"><strong>How it helps: </strong>{info.help}</p>
                        <PictureButton picture={learning ? 'shut' : 'learn'} className="w-full" aria-expanded={learning} aria-controls={`bug-learn-${item.crop.id}`}
                          onClick={() => toggle(setLearningIds, item.crop.id)}>
                          {learning ? `Close learning about ${name}` : `Learn about ${name}`}
                        </PictureButton>
                        <div id={`bug-learn-${item.crop.id}`} hidden={!learning} className="space-y-3">
                          <p><strong>Try this: </strong>{info.activity}</p>
                          <details className="rounded-lg bg-secondary p-3">
                            <summary className="flex min-h-11 cursor-pointer items-center gap-2 py-2 font-semibold"><Picture name="grownup" />For grown-ups: plant details</summary>
                            <div className="space-y-2 pt-2">
                              <p><strong>Full plant name: </strong>{item.crop.common_name || item.crop.name}</p>
                              {item.crop.scientific_name && <p><strong>Scientific name: </strong>{item.crop.scientific_name}</p>}
                              <p><strong>Garden notes: </strong>{item.crop.library_note || 'No plant notes yet.'}</p>
                              <p>These notes do not tell you how to make sprays or mixtures. Check local growing advice and the plant label before planting.</p>
                            </div>
                          </details>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
              {items.length > 3 && <PictureButton picture={showAll ? 'shut' : 'open'} className="mt-4"
                aria-expanded={showAll} onClick={() => toggle(setExpandedTiers, tier.key)}>
                {showAll ? 'Show fewer plants' : `See more plants (${items.length - 3} more)`}
              </PictureButton>}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default ScentCorridorPanel;
