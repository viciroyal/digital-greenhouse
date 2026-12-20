import { useState } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import type { MasterCrop } from '@/hooks/useMasterCrops';
import { MAX_PLACES, MAX_PLACE_PLANTS, keepApartPairs, type GardenPlace, type PlaceKind } from './gardenPlaces';

const label = (crop: MasterCrop) => crop.common_name || crop.name;

/** "Sort my plants": shows every bed or pot, why its plants are together, and lets the family move them. */
export default function GardenPlacesPanel({ places, crops, activeId, kind, sunNote, onOpen, onMove, onAdd, onRemove, onSortAgain, onStart, onLeave }: {
  places: GardenPlace[] | null; crops: MasterCrop[]; activeId: string; kind: PlaceKind; sunNote?: string;
  onOpen: (id: string) => void; onMove: (plantId: string, toId: string) => void; onAdd: () => void;
  onRemove: (id: string) => void; onSortAgain: () => void; onStart: () => void; onLeave: () => void;
}) {
  const [moving, setMoving] = useState<string | null>(null);
  const word = kind === 'pot' ? 'pot' : 'bed';
  if (!places) return <section aria-label="Sort my plants" className="space-y-4 text-base">
    <p>Your plants are in one {word} now.</p>
    <p>Tap the button to sort them into garden places. Plants listed to keep apart get their own {word}.</p>
    <button className="scene-button scene-primary gap-2" disabled={!crops.length} onClick={onStart}><Picture name="places" />Sort my plants for me</button>
    <p>Nothing is saved until you tap Save bed settings.</p>
  </section>;
  const find = (id: string) => crops.find(crop => crop.id === id);
  return <section aria-label="Sort my plants" className="space-y-4 text-base">
    <p>Each box is one {word}. Plants in the same box grow together.</p>
    {sunNote && <p>Your sunshine: {sunNote}. The plant list does not say how much sun each plant needs. Check with a grown-up.</p>}
    {places.map(place => {
      const group = place.plantIds.flatMap(id => { const crop = find(id); return crop ? [crop] : []; });
      const clashes = keepApartPairs(group);
      return <article key={place.id} aria-label={place.name} className="rounded-xl border border-border bg-card p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bubble">{place.name}</h3>
          {place.id === activeId ? <span className="text-sm font-semibold">You are looking at this {word}</span>
            : <button className="scene-button gap-2" onClick={() => onOpen(place.id)}><Picture name="open" />Show {place.name}</button>}
        </div>
        <p>{place.reason}</p>
        {clashes.map(([a, b]) => <p key={`${a.id}-${b.id}`} role="alert" className="rounded-lg bg-destructive/15 p-2">Keep {label(a)} and {label(b)} apart if you can. You can still choose this.</p>)}
        <ul className="space-y-2">
          {group.map(crop => <li key={crop.id} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{label(crop)}</span>
              <button className="scene-button gap-2" aria-expanded={moving === crop.id} onClick={() => setMoving(moving === crop.id ? null : crop.id)}><Picture name={moving === crop.id ? 'close' : 'change'} />{moving === crop.id ? 'Keep it here' : `Move ${label(crop)}`}</button>
            </div>
            {moving === crop.id && <div className="flex flex-wrap gap-2" role="group" aria-label={`Where should ${label(crop)} go?`}>
              {places.filter(other => other.id !== place.id).map(other => <button key={other.id} className="scene-button gap-2" disabled={other.plantIds.length >= MAX_PLACE_PLANTS} onClick={() => { onMove(crop.id, other.id); setMoving(null); }}><Picture name="places" />Move to {other.name}</button>)}
              {places.length === 1 && <p >Add a {word} first, then move this plant.</p>}
            </div>}
          </li>)}
        </ul>
        {!group.length && places.length > 1 && <button className="scene-button gap-2" onClick={() => onRemove(place.id)}><Picture name="remove" />Remove this empty {word}</button>}
      </article>;
    })}
    <div className="flex flex-wrap gap-2">
      <button className="scene-button gap-2" disabled={places.length >= MAX_PLACES} onClick={onAdd}><Picture name="add" />Add a {word}</button>
      <button className="scene-button gap-2" onClick={onSortAgain}><Picture name="retry" />Sort again for me</button>
    </div>
    <details className="rounded-xl border border-border p-3"><summary className="min-h-11 flex items-center gap-2 cursor-pointer"><Picture name="more" />More choices</summary>
      <p className="my-2">Go back to one {word}. The app will suggest plants.</p>
      <button className="scene-button gap-2" onClick={onLeave}><Picture name="plants" />Use the studio's plant ideas</button>
    </details>
    <p>Nothing is saved until you tap Save bed settings.</p>
  </section>;
}
