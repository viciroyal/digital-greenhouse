import { useGardenToolRecord } from '@/hooks/useGardenToolRecord';
import { useState } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import { PictureButton, PictureLine } from '@/components/layout/toolParts';

interface SupplyItem {
  id: string;
  label: string;
  emoji: string;
  weight: number;
  tip: string;
  alternatives: string;
}

/** Ids and weights are the saved record and the score. Only the words are plain. */
const SUPPLY_CHECKLIST: SupplyItem[] = [
  { id: 'seeds', label: 'Good seeds (heirloom kinds)', emoji: '🌰', weight: 12, tip: 'Heirloom seeds are old kinds. You can save their seeds for next year. Check the packed date on the packet.', alternatives: 'Seed libraries and seed swaps share seeds for free or a low cost.' },
  { id: 'trays', label: 'Seed trays or soil blocks', emoji: '🫘', weight: 12, tip: 'A soil block is a pressed cube of soil. It needs no plastic. Cell trays work too.', alternatives: 'You can make pots from newspaper, egg cartons or paper rolls.' },
  { id: 'mix', label: 'Seed-starting mix with compost', emoji: '🌱', weight: 15, tip: 'A mix with compost and worm castings brings helpful soil life to seedlings.', alternatives: 'To make it: 1 part sifted compost, 1 part coco coir, 1 part vermiculite and a handful of worm castings.' },
  { id: 'compost', label: 'Compost or worm castings', emoji: '🪱', weight: 18, tip: 'Compost feeds soil life, loosens soil and holds water.', alternatives: 'Start a worm bin (about $30) or a compost pile. Some cities give compost away. In Atlanta, ask Food Well Alliance.' },
  { id: 'cover_crop', label: 'Cover plant seed (clover, rye, vetch)', emoji: '🌾', weight: 14, tip: 'Cover plants add nitrogen and stop soil washing away. Try not to leave soil bare.', alternatives: 'Crimson clover is cheap and easy. Daikon radish loosens hard soil. Mixing kinds works well.' },
  { id: 'inoculant', label: 'Helpful root fungi (mycorrhizal inoculant)', emoji: '🍄', weight: 12, tip: 'These fungi help roots reach more water and phosphorus. Put them right on the roots when planting.', alternatives: 'Some growers use a little soil from under healthy trees. Ask who owns the land first. Digging less keeps the fungi in your soil alive.' },
  { id: 'mulch', label: 'Mulch (straw, leaves, woodchips)', emoji: '🍂', weight: 14, tip: 'Mulch covers soil like a forest floor. It slows weeds, holds water and feeds fungi.', alternatives: 'Free mulch: fallen leaves, grass cuttings, cardboard. Tree workers often give away woodchips. Look up ChipDrop.' },
  { id: 'biochar', label: 'Biochar (charcoal for soil)', emoji: '🔥', weight: 8, tip: 'Biochar holds plant food and water for a very long time. Soak it in compost before use.', alternatives: 'Never add plain biochar. Making biochar uses fire. It is a grown-up job.' },
  { id: 'foliar', label: 'Leaf spray (compost tea, kelp, fish)', emoji: '🐟', weight: 8, tip: 'A leaf spray feeds a plant through its leaves.', alternatives: 'A grown-up can brew compost tea in a 5-gallon bucket with an aquarium pump. Setup costs under $15.' },
  { id: 'refractometer', label: 'Sugar meter (refractometer)', emoji: '🔬', weight: 10, tip: 'It measures the sugar in plant juice. This number is called Brix. Some growers use it to check plant health.', alternatives: 'A basic one costs about $20 online.' },
  { id: 'soil_test', label: 'Soil test kit or lab', emoji: '🧪', weight: 10, tip: 'Test the soil before adding anything. Test again each year.', alternatives: 'A local extension office often tests soil for a low cost.' },
  { id: 'broadfork', label: 'Broadfork or no-dig tools', emoji: '⛏️', weight: 8, tip: 'A broadfork is a wide fork. It loosens soil without turning it over.', alternatives: 'Tarps and cardboard can start a new bed with no digging. A digging fork also works.' },
  { id: 'rain_harvest', label: 'Rain barrel', emoji: '🌧️', weight: 7, tip: 'Rainwater has no chlorine. 1 inch of rain on 1,000 square feet is 623 gallons.', alternatives: 'One 55-gallon barrel under a downspout is a good start.' },
];

interface PropagationReadinessProps {
  zoneColor: string;
}

const PropagationReadiness = (_props: PropagationReadinessProps) => {
  const record = useGardenToolRecord<string[]>('readiness', []);
  const checkedItems = new Set(record.value);
  const [expandedTip, setExpandedTip] = useState<string | null>(null);
  const loaded = record.load.isSuccess;
  const syncing = record.save.isPending;
  const setCheckedItems = (update: Set<string> | ((prev: Set<string>) => Set<string>)) => {
    const next = typeof update === 'function' ? update(checkedItems) : update;
    record.save.mutate([...next]);
  };

  const toggle = (id: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetAll = () => {
    const empty = new Set<string>();
    setCheckedItems(empty);
  };

  const totalWeight = SUPPLY_CHECKLIST.reduce((s, i) => s + i.weight, 0);
  const earnedWeight = SUPPLY_CHECKLIST.filter(i => checkedItems.has(i.id)).reduce((s, i) => s + i.weight, 0);
  const score = Math.round((earnedWeight / totalWeight) * 100);

  const missing = SUPPLY_CHECKLIST.filter(i => !checkedItems.has(i.id));
  const topMissing = missing.sort((a, b) => b.weight - a.weight).slice(0, 3);

  const vibeLabel =
    score >= 90 ? 'Ready to grow' :
    score >= 65 ? 'A good start' :
    score >= 40 ? 'Getting there' :
    score > 0 ? 'Just starting' :
    'Tick what you have';
  const saveWords = record.load.isError || record.save.isError ? 'Not saved.' : !loaded ? 'Loading your ticks.' : syncing ? 'Saving your ticks.' : record.device ? 'Your ticks are saved on this device.' : 'Your ticks are saved in your account.';

  return (
    <section aria-label="What do you have?" className="space-y-3 text-base leading-relaxed">
      {(record.load.isError || record.save.isError) && <p role="alert">{record.load.error?.message || record.save.error?.message}</p>}
      <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="jobs" />What do you have?</h5>
      <p>This list is a guide. You can start with less. Tick what you already have.</p>
      <PictureLine picture="save">{saveWords}</PictureLine>
      {checkedItems.size > 0 && <PictureButton picture="clear" disabled={record.save.isPending || record.load.isError} onClick={resetAll}>Clear all ticks</PictureButton>}

      <ul className="space-y-3">
        {SUPPLY_CHECKLIST.map(item => {
          const checked = checkedItems.has(item.id);
          const isExpanded = expandedTip === item.id;
          return (
            <li key={item.id} className="space-y-2 rounded-xl border border-border p-3">
              <PictureButton picture="done" className="w-full" chosen={checked} chosenWord="I have this" disabled={!record.load.isSuccess || record.save.isPending} onClick={() => toggle(item.id)}>
                <span aria-hidden="true">{item.emoji} </span>{item.label}
              </PictureButton>
              <PictureButton picture={isExpanded ? 'shut' : 'learn'} aria-expanded={isExpanded} aria-label={`${isExpanded ? 'Close' : 'Open'} tips for ${item.label}`} onClick={() => setExpandedTip(isExpanded ? null : item.id)}>
                {isExpanded ? 'Close tips' : 'Open tips'}
              </PictureButton>
              {isExpanded && <div className="space-y-2 rounded-xl bg-secondary p-3">
                <p><strong>What it is for: </strong>{item.tip}</p>
                <p><strong>Other ways: </strong>{item.alternatives}</p>
              </div>}
            </li>
          );
        })}
      </ul>

      <div className="space-y-2 rounded-xl border border-border p-3" role="status">
        <p className="font-semibold">{vibeLabel}: {score} out of 100.</p>
        <div className="h-3 overflow-hidden rounded-full bg-secondary" aria-hidden="true"><div className="h-full rounded-full bg-primary" style={{ width: `${score}%` }} /></div>
        {topMissing.length > 0 && score < 90 && <div>
          <p>{score >= 65 ? 'Good to get next:' : 'These would help most:'}</p>
          <ul className="list-disc pl-6">{topMissing.map(item => <li key={item.id}><span aria-hidden="true">{item.emoji} </span>{item.label}</li>)}</ul>
        </div>}
        {score >= 90 && <p>You have most things. It is time to plant seeds.</p>}
      </div>
    </section>
  );
};

export default PropagationReadiness;
