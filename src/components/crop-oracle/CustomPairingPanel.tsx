import { useState, useMemo } from 'react';
import { Reorder } from 'framer-motion';
import { Picture } from '@/components/layout/gardenPictures';
import { PictureButton, PictureLine } from '@/components/layout/toolParts';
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

  return (
    <div className="rounded-2xl border border-border bg-background p-4 space-y-4 text-foreground">
      <PictureLine picture="about">This is a practice list. It does not change your garden plan.</PictureLine>
      <p className="font-semibold">{filledCount} of {slots.length} plants chosen</p>
      <p>Some plants are left out. Our notes say they may not grow well with your choices.</p>
      <Reorder.Group axis="y" values={slots} onReorder={setSlots} className="space-y-4">
        {slots.map((slot, index) => (
          <Reorder.Item key={slot.id} value={slot} className="rounded-xl border border-border bg-card p-4 space-y-3"
            style={{ touchAction: 'pan-y' }}>
            <section aria-label={`Plant space ${index + 1}`} className="space-y-3">
              <h4 className="text-lg font-semibold flex items-center gap-2"><Picture name="plant" className="h-6 w-6" />Plant space {index + 1}</h4>
              {slot.crop ? <>
                <p className="text-lg font-semibold break-words">{slot.crop.common_name || slot.crop.name}</p>
                <p>{neighborNote(slot.crop, placedCrops)}</p>
                <div className="flex flex-wrap gap-2">
                  <PictureButton picture="change" onClick={() => openSearch(slot.id)}>Change plant</PictureButton>
                  <PictureButton picture="clear" onClick={() => clearSlot(slot.id)}>Remove plant</PictureButton>
                </div>
                <details>
                  <summary className="flex min-h-11 cursor-pointer items-center gap-2 py-2 font-semibold"><Picture name="grownup" />For grown-ups: plant details</summary>
                  <p>Full plant name: {slot.crop.common_name || slot.crop.name}</p>
                  {slot.crop.scientific_name && <p>Scientific name: {slot.crop.scientific_name}</p>}
                  <p>Plant group: {slot.crop.category}</p>
                  {slot.crop.chord_interval && <p>Music group: {slot.crop.chord_interval}</p>}
                  <p>Check sunlight, water, and room to grow. A neighbor note is not a promise.</p>
                </details>
              </> : <PictureButton picture="search" className="w-full" onClick={() => openSearch(slot.id)}>Choose a plant</PictureButton>}
              {searchSlotId === slot.id && <div className="rounded-xl border border-border bg-secondary p-3 space-y-3">
                <label htmlFor={`plant-search-${slot.id}`} className="block font-semibold">Find a plant for space {index + 1}</label>
                <input id={`plant-search-${slot.id}`} type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Type a plant name" autoFocus className="w-full min-h-11 rounded-xl border border-border bg-background px-3 py-2" />
                <p>Plants with a neighbor note come first. Read the note with a grown-up.</p>
                <div className="max-h-80 overflow-y-auto space-y-2">
                  {filteredCrops.length === 0 ? <p>No plants found. Try another name. Some plants are left out of this list.</p> : filteredCrops.map(entry => (
                    <button key={entry.crop.id} onClick={() => assignCrop(slot.id, entry.crop)}
                      className="flex min-h-14 w-full items-start gap-2 rounded-xl border border-border bg-card p-3 text-left">
                      <Picture name="plants" className="mt-1 h-5 w-5" /><span className="min-w-0"><span className="block font-semibold break-words">{entry.crop.common_name || entry.crop.name}</span>
                      <span className="block">{neighborNote(entry.crop, placedCrops)}</span></span>
                    </button>
                  ))}
                </div>
                <PictureButton picture="close" onClick={() => setSearchSlotId(null)}>Close plant search</PictureButton>
              </div>}
              <div className="flex flex-wrap gap-2">
                <PictureButton picture="up" aria-label={`Move plant space ${index + 1} up`} disabled={index === 0} onClick={() => moveSlot(index, -1)}>Move up</PictureButton>
                <PictureButton picture="down" aria-label={`Move plant space ${index + 1} down`} disabled={index === slots.length - 1} onClick={() => moveSlot(index, 1)}>Move down</PictureButton>
                <PictureButton picture="remove" disabled={slots.length <= 2} onClick={() => removeSlot(slot.id)}>Remove plant space</PictureButton>
              </div>
              <p>Remove plant takes the plant out of this space. Remove plant space takes away the whole space.</p>
            </section>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      <PictureButton picture="add" onClick={addSlot} disabled={slots.length >= 13}>Add plant space</PictureButton>
      <p>Use 2 to 13 spaces. Press Move up or Move down to change the order. You can also drag a card.</p>
    </div>
  );
};

export default CustomPairingPanel;
