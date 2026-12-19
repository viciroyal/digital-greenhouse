import { useState, useMemo } from 'react';
import { Reorder } from 'framer-motion';
import { Sprout } from 'lucide-react';
import type { MasterCrop } from '@/hooks/useMasterCrops';
import { isAntagonist, isExplicitCompanion } from '@/lib/companionScoring';
import { neighborNote } from './gardenPlainWords';

interface PairingSlot {
  id: string;
  crop: MasterCrop | null;
}

interface CustomPairingPanelProps {
  zoneColor: string;
  zoneName: string;
  availableCrops: MasterCrop[];
}

const CustomPairingPanel = ({ availableCrops }: CustomPairingPanelProps) => {
  const [slots, setSlots] = useState<PairingSlot[]>([
    { id: 'slot-1', crop: null },
    { id: 'slot-2', crop: null },
    { id: 'slot-3', crop: null },
  ]);
  const [searchSlotId, setSearchSlotId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [nextSlotId, setNextSlotId] = useState(4);

  const addSlot = () => {
    if (slots.length >= 13) return;
    setSlots(prev => [...prev, { id: `slot-${nextSlotId}`, crop: null }]);
    setNextSlotId(prev => prev + 1);
  };

  const removeSlot = (id: string) => {
    if (slots.length <= 2) return;
    setSlots(prev => prev.filter(s => s.id !== id));
    if (searchSlotId === id) setSearchSlotId(null);
  };

  const assignCrop = (slotId: string, crop: MasterCrop) => {
    setSlots(prev => prev.map(s => s.id === slotId ? { ...s, crop } : s));
    setSearchSlotId(null);
    setSearchQuery('');
  };

  const clearSlot = (slotId: string) => {
    setSlots(prev => prev.map(s => s.id === slotId ? { ...s, crop: null } : s));
  };

  const usedCropIds = new Set(slots.filter(s => s.crop).map(s => s.crop!.id));
  const placedCrops = useMemo(() => slots.filter(s => s.crop).map(s => s.crop!), [slots]);

  // Categorize crops: filter out antagonists, boost companions
  const filteredCrops = useMemo(() => {
    return availableCrops.filter(c => {
      if (usedCropIds.has(c.id)) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.common_name || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q)
      );
    }).map(c => {
      const clashWith = placedCrops.find(p => isAntagonist(c, p));
      const companionOf = placedCrops.find(p => isExplicitCompanion(c, p));
      return { crop: c, clashWith, companionOf };
    }).filter(entry => !entry.clashWith) // hide antagonists
    .sort((a, b) => {
      // companions first
      if (a.companionOf && !b.companionOf) return -1;
      if (!a.companionOf && b.companionOf) return 1;
      return 0;
    }).slice(0, 30);
  }, [availableCrops, usedCropIds, searchQuery, placedCrops]);

  const filledCount = slots.filter(s => s.crop).length;

  const openSearch = (id: string) => { setSearchSlotId(id); setSearchQuery(''); };
  const moveSlot = (index: number, offset: number) => {
    const destination = index + offset;
    if (destination < 0 || destination >= slots.length) return;
    setSlots(prev => {
      const next = [...prev];
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  };
  const buttonClass = 'min-h-11 rounded-xl border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40';

  return (
    <div className="rounded-2xl border border-border bg-background p-4 space-y-4 text-foreground">
      <p className="text-base">This is a practice list. It does not change your garden plan.</p>
      <p className="font-semibold">{filledCount} of {slots.length} plants chosen</p>
      <p>Some plants are left out because our notes say they may not grow well with your choices.</p>
      <Reorder.Group axis="y" values={slots} onReorder={setSlots} className="space-y-4">
        {slots.map((slot, index) => (
          <Reorder.Item key={slot.id} value={slot} className="rounded-xl border border-border bg-card p-4 space-y-3"
            style={{ touchAction: 'pan-y' }}>
            <section aria-label={`Plant space ${index + 1}`} className="space-y-3">
              <h4 className="text-lg font-semibold flex items-center gap-2"><Sprout aria-hidden="true" className="w-6 h-6" />Plant space {index + 1}</h4>
              {slot.crop ? <>
                <p className="text-lg font-semibold break-words">{slot.crop.common_name || slot.crop.name}</p>
                <p>{neighborNote(slot.crop, placedCrops)}</p>
                <div className="flex flex-wrap gap-2">
                  <button className={buttonClass} onClick={() => openSearch(slot.id)}>Change plant</button>
                  <button className={buttonClass} onClick={() => clearSlot(slot.id)}>Remove plant</button>
                </div>
                <details>
                  <summary className="min-h-11 py-3 cursor-pointer font-semibold">For grown-ups — plant details</summary>
                  <p>Full plant name: {slot.crop.common_name || slot.crop.name}</p>
                  {slot.crop.scientific_name && <p>Scientific name: {slot.crop.scientific_name}</p>}
                  <p>Plant group: {slot.crop.category}</p>
                  {slot.crop.chord_interval && <p>Music group: {slot.crop.chord_interval}</p>}
                  <p>Check sunlight, water, and room to grow. A neighbor note is not a promise that the plants will grow well.</p>
                </details>
              </> : <button className={`${buttonClass} w-full text-left`} onClick={() => openSearch(slot.id)}>Choose a plant</button>}
              {searchSlotId === slot.id && <div className="rounded-xl border border-border bg-secondary p-3 space-y-3">
                <label htmlFor={`plant-search-${slot.id}`} className="block font-semibold">Find a plant for space {index + 1}</label>
                <input id={`plant-search-${slot.id}`} type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Type a plant name" autoFocus className="w-full min-h-11 rounded-xl border border-border bg-background px-3 py-2" />
                <p className="text-sm">Plants with a neighbor note appear first. Read the note with a grown-up.</p>
                <div className="max-h-80 overflow-y-auto space-y-2">
                  {filteredCrops.length === 0 ? <p>No plants found. Try another name. Some choices may be hidden to avoid poor neighbors.</p> : filteredCrops.map(entry => (
                    <button key={entry.crop.id} onClick={() => assignCrop(slot.id, entry.crop)}
                      className="min-h-14 w-full rounded-xl border border-border bg-card p-3 text-left space-y-1">
                      <span className="block font-semibold break-words">{entry.crop.common_name || entry.crop.name}</span>
                      <span className="block text-sm">{neighborNote(entry.crop, placedCrops)}</span>
                    </button>
                  ))}
                </div>
                <button className={buttonClass} onClick={() => setSearchSlotId(null)}>Close plant search</button>
              </div>}
              <div className="flex flex-wrap gap-2">
                <button aria-label={`Move plant space ${index + 1} up`} className={buttonClass} disabled={index === 0} onClick={() => moveSlot(index, -1)}>Move up</button>
                <button aria-label={`Move plant space ${index + 1} down`} className={buttonClass} disabled={index === slots.length - 1} onClick={() => moveSlot(index, 1)}>Move down</button>
                <button className={buttonClass} disabled={slots.length <= 2} onClick={() => removeSlot(slot.id)}>Remove plant space</button>
              </div>
              <p className="text-sm">Remove plant clears the plant. Remove plant space takes away this whole space.</p>
            </section>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      <button onClick={addSlot} disabled={slots.length >= 13} className={buttonClass}>Add plant space</button>
      <p>Use 2 to 13 spaces. Use Move up and Move down to change the order. You can also drag a card.</p>
    </div>
  );
};

export default CustomPairingPanel;
