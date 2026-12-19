import { companionScore, isAntagonist, isExplicitCompanion } from '@/lib/companionScoring';
import type { MasterCrop } from '@/hooks/useMasterCrops';
import { emptyBed, parseSpacing, type BedSettings } from './bedEstimate';
import type { BedMarks } from './bedDiagram';

export type PlaceKind = 'bed' | 'pot';
export interface GardenPlace { id: string; kind: PlaceKind; name: string; reason: string; plantIds: string[]; bed: BedSettings; marks: BedMarks }
/** Where the garden grows: pots, or beds of one starting size in feet. */
export interface PlaceSpace { kind: PlaceKind; width: number; length: number }
export const MAX_PLACES = 8;
export const MAX_PLACE_PLANTS = 7;

export function spaceFromFirstGarden(space: string): PlaceSpace {
  if (space === 'windowsill' || space === 'patio') return { kind: 'pot', width: 0, length: 0 };
  return { kind: 'bed', width: 4, length: space === 'big-yard' ? 8 : 4 };
}

const label = (crop: MasterCrop) => crop.common_name || crop.name;
const apart = (a: MasterCrop, b: MasterCrop) => isAntagonist(a, b) || isAntagonist(b, a);
const neighbors = (a: MasterCrop, b: MasterCrop) => !apart(a, b) && (isExplicitCompanion(a, b) || isExplicitCompanion(b, a));
const listNames = (crops: MasterCrop[]) => {
  const names = crops.map(label);
  return names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

/** A group fits when every equal strip is at least as wide as the widest spacing; pots hold two listed neighbors at most. */
export function fitsTogether(group: MasterCrop[], space: PlaceSpace) {
  if (group.length > MAX_PLACE_PLANTS) return false;
  if (space.kind === 'pot') return group.length <= 2 && group.every((a, i) => group.slice(i + 1).every(b => neighbors(a, b)));
  const widest = Math.max(0, ...group.map(crop => parseSpacing(crop.spacing_inches) ?? 0));
  return group.length <= 1 || (space.width * 12) / group.length >= widest;
}

export function keepApartPairs(group: MasterCrop[]) {
  return group.flatMap((a, i) => group.slice(i + 1).filter(b => apart(a, b)).map(b => [a, b] as const));
}

/** Smallest pot for the group in gallons, or null when any plant has no listed size. */
export function potGallons(group: MasterCrop[]) {
  if (!group.length || group.some(crop => !(Number(crop.min_container_gal) > 0))) return null;
  return group.reduce((sum, crop) => sum + Number(crop.min_container_gal), 0);
}

/** Plain reason for a place. It never claims help that the plant list does not state. */
export function describePlace(group: MasterCrop[], everyone: MasterCrop[], kind: PlaceKind) {
  const word = kind === 'pot' ? 'pot' : 'bed';
  let text: string;
  if (!group.length) text = `This ${word} is empty. Move a plant here.`;
  else if (group.length === 1) {
    const others = everyone.filter(other => other.id !== group[0].id && apart(group[0], other));
    text = others.length ? `${label(group[0])} gets its own ${word} so it stays apart from ${listNames(others)}.`
      : kind === 'pot' ? `${label(group[0])} grows in its own pot.` : `${label(group[0])} has this bed to itself so it has room to grow.`;
  } else {
    const clash = keepApartPairs(group);
    const pairs = group.flatMap((a, i) => group.slice(i + 1).filter(b => neighbors(a, b)).map(b => [a, b] as const));
    const everyoneHasNeighbor = group.every(crop => pairs.some(pair => pair.includes(crop)));
    text = clash.length ? `${label(clash[0][0])} and ${label(clash[0][1])} are listed as plants to keep apart.`
      : everyoneHasNeighbor ? 'These are listed as good neighbors.'
      : pairs.length ? `${label(pairs[0][0])} and ${label(pairs[0][1])} are listed as good neighbors. No problems are listed for the others.`
      : 'No problems are listed for these plants.';
  }
  if (kind === 'pot' && group.length) {
    const gallons = potGallons(group);
    text += gallons ? ` Use a pot that holds at least ${gallons} ${gallons === 1 ? 'gallon' : 'gallons'}.` : ' Ask a grown-up to choose the pot size.';
  }
  return text;
}

const startBed = (space: PlaceSpace): BedSettings => space.kind === 'pot' ? emptyBed()
  : { ...emptyBed(), width: String(space.width), length: String(space.length), custom: ![[4, 4], [4, 8], [10, 10]].some(([w, l]) => w === space.width && l === space.length) };

/** Names and reasons follow the current grouping; ids, sizes and marks are kept. */
export function refreshPlaces(places: GardenPlace[], crops: MasterCrop[]): GardenPlace[] {
  const everyone = places.flatMap(place => place.plantIds).flatMap(id => crops.filter(crop => crop.id === id));
  const counts: Record<PlaceKind, number> = { bed: 0, pot: 0 };
  return places.map(place => {
    counts[place.kind] += 1;
    const group = place.plantIds.flatMap(id => everyone.filter(crop => crop.id === id).slice(0, 1));
    return { ...place, name: `${place.kind === 'pot' ? 'Pot' : 'Bed'} ${counts[place.kind]}`, reason: describePlace(group, everyone, place.kind) };
  });
}

/**
 * Sorts picked plants into beds or pots. Plants listed to keep apart never share,
 * listed neighbors are preferred, and a place only takes what fits.
 */
export function sortIntoPlaces(picks: MasterCrop[], space: PlaceSpace): GardenPlace[] {
  const plants = [...new Map(picks.map(crop => [crop.id, crop])).values()];
  const order = [...plants].sort((a, b) =>
    companionScore(b, plants.filter(p => p.id !== b.id)) - companionScore(a, plants.filter(p => p.id !== a.id))
    || label(a).localeCompare(label(b)) || a.id.localeCompare(b.id));
  const groups: MasterCrop[][] = [];
  for (const plant of order) {
    let best = -1, bestScore = -Infinity;
    groups.forEach((group, index) => {
      if (group.some(other => apart(plant, other)) || !fitsTogether([...group, plant], space)) return;
      const score = companionScore(plant, group);
      if (score > bestScore) { best = index; bestScore = score; }
    });
    if (best < 0 && groups.length >= MAX_PLACES) {
      // Out of places: use the emptiest one that does not break a keep-apart rule, else the emptiest.
      const ranked = groups.map((group, index) => ({ index, size: group.length, clash: group.some(other => apart(plant, other)) }))
        .sort((a, b) => Number(a.clash) - Number(b.clash) || a.size - b.size);
      best = ranked[0].index;
    }
    if (best >= 0) groups[best].push(plant); else groups.push([plant]);
  }
  return refreshPlaces(groups.map((group, index) => ({
    id: index === 0 ? 'main' : `p${index + 1}`, kind: space.kind, name: '', reason: '',
    plantIds: group.map(crop => crop.id), bed: startBed(space), marks: {},
  })), plants);
}

export function movePlant(places: GardenPlace[], plantId: string, toId: string, crops: MasterCrop[]) {
  const target = places.find(place => place.id === toId);
  if (!target || target.plantIds.includes(plantId) || target.plantIds.length >= MAX_PLACE_PLANTS) return places;
  return refreshPlaces(places.map(place => {
    const plantIds = place.id === toId ? [...place.plantIds, plantId] : place.plantIds.filter(id => id !== plantId);
    const marks = { ...place.marks }; if (place.id !== toId) delete marks[plantId];
    return { ...place, plantIds, marks };
  }), crops);
}

export function addPlace(places: GardenPlace[], space: PlaceSpace, crops: MasterCrop[]) {
  if (places.length >= MAX_PLACES) return places;
  let n = 2; while (places.some(place => place.id === `p${n}`)) n += 1;
  return refreshPlaces([...places, { id: `p${n}`, kind: space.kind, name: '', reason: '', plantIds: [], bed: startBed(space), marks: {} }], crops);
}

export function removeEmptyPlace(places: GardenPlace[], id: string, crops: MasterCrop[]) {
  const place = places.find(p => p.id === id);
  if (!place || place.plantIds.length || places.length <= 1) return places;
  return refreshPlaces(places.filter(p => p.id !== id), crops);
}
