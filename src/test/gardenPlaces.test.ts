import { describe, expect, it } from 'vitest';
import type { MasterCrop } from '@/hooks/useMasterCrops';
import { addPlace, movePlant, sortIntoPlaces, spaceFromFirstGarden } from '@/components/crop-oracle/gardenPlaces';
import { planPlaces, readSavedBedPlan } from '@/components/crop-oracle/savedBedPlan';
import { allSavedSpots } from '../../supabase/functions/garden-bed-settings/plantedSpots';

const crop = (name: string, extra: Partial<MasterCrop> = {}) => ({ id: name.toLowerCase(), name, common_name: name, companion_crops: null, planting_season: null, growth_habit: null, spacing_inches: '12', min_container_gal: null, ...extra }) as MasterCrop;
const box = spaceFromFirstGarden('small-bed'), pots = spaceFromFirstGarden('patio');
const names = (places: { plantIds: string[] }[]) => places.map(place => [...place.plantIds].sort());

describe('Sorting picked plants into garden places', () => {
  it('puts listed neighbors in one bed and says why', () => {
    const places = sortIntoPlaces([crop('Tomato', { companion_crops: ['Basil', 'Marigold'] }), crop('Basil', { companion_crops: ['Tomato'] }), crop('Marigold', { companion_crops: ['Tomato'] })], box);
    expect(names(places)).toEqual([['basil', 'marigold', 'tomato']]);
    expect(places[0]).toMatchObject({ id: 'main', kind: 'bed', name: 'Bed 1', reason: 'These are listed as good neighbors.', bed: { width: '4', length: '4' } });
  });
  it('never puts plants listed to keep apart in the same place', () => {
    const places = sortIntoPlaces([crop('Mint'), crop('Parsley'), crop('Tomato'), crop('Potato')], box);
    for (const place of places) {
      expect(place.plantIds.includes('mint') && place.plantIds.includes('parsley')).toBe(false);
      expect(place.plantIds.includes('tomato') && place.plantIds.includes('potato')).toBe(false);
    }
    expect(places).toHaveLength(2);
  });
  it('does not claim help when nothing is listed', () => {
    expect(sortIntoPlaces([crop('Lettuce'), crop('Zinnia')], box)[0].reason).toBe('No problems are listed for these plants.');
  });
  it('opens another bed when a strip would be narrower than a plant needs', () => {
    // A 4-foot bed is 48 inches: two 24-inch plants fit, a third would leave 16-inch strips.
    const places = sortIntoPlaces([crop('Squash', { spacing_inches: '24' }), crop('Okra', { spacing_inches: '24' }), crop('Eggplant', { spacing_inches: '24' })], box);
    expect(places.map(place => place.plantIds.length)).toEqual([2, 1]);
    expect(places.map(place => place.name)).toEqual(['Bed 1', 'Bed 2']);
  });
  it('uses 4 × 8 beds for a big yard', () => {
    expect(sortIntoPlaces([crop('Lettuce')], spaceFromFirstGarden('big-yard'))[0].bed).toMatchObject({ width: '4', length: '8', custom: false });
  });
  it('gives each plant its own pot unless they are listed neighbors, and never guesses a pot size', () => {
    const places = sortIntoPlaces([crop('Basil', { companion_crops: ['Tomato'], min_container_gal: 2 }), crop('Tomato', { companion_crops: ['Basil'], min_container_gal: 5 }), crop('Mint'), crop('Parsley', { min_container_gal: 1 })], pots);
    expect(names(places)).toEqual(expect.arrayContaining([['basil', 'tomato'], ['mint'], ['parsley']]));
    expect(places).toHaveLength(3);
    const text = (id: string) => places.find(place => place.plantIds.includes(id))!.reason;
    expect(text('tomato')).toBe('These are listed as good neighbors. Use a pot that holds at least 7 gallons.');
    expect(text('mint')).toBe('Mint gets its own pot so it stays apart from Parsley. Ask a grown-up to choose the pot size.');
    expect(places.every(place => place.kind === 'pot' && place.bed.width === '')).toBe(true);
  });
  it('gives the same answer for the same picks in any order', () => {
    const picks = [crop('Mint'), crop('Parsley'), crop('Tomato', { companion_crops: ['Basil'] }), crop('Basil')];
    expect(sortIntoPlaces([...picks].reverse(), box)).toEqual(sortIntoPlaces(picks, box));
  });
  it('lets the family move a plant and warns in the reason when they should be apart', () => {
    const all = [crop('Mint'), crop('Parsley')];
    const moved = movePlant(addPlace(sortIntoPlaces(all, box), box, all), 'parsley', 'main', all);
    const main = moved.find(place => place.id === 'main')!;
    expect([...main.plantIds].sort()).toEqual(['mint', 'parsley']);
    expect(main.reason).toMatch(/are listed as plants to keep apart\.$/);
    expect(moved.filter(place => place.plantIds.includes('parsley'))).toHaveLength(1);
  });
});

describe('Saved gardens with several places', () => {
  const a = '12345678-1234-4234-8234-123456789012', b = '22345678-1234-4234-8234-123456789012';
  const bed = (id: string) => ({ width: '4', length: '4', custom: false, choices: { [id]: { included: true, start: '' as const, spacing: '12' } } });
  const old = { bed: bed(a), environment: 'raised-bed', zoneHz: [639], proMode: false, hardinessZone: null, hardinessSubZone: null, selectedState: null, slots: [a], marks: { [a]: [[1, 1]] } };
  it('reads a garden saved before places as Bed 1 with its marks and the same spot names', () => {
    const plan = readSavedBedPlan(old)!;
    expect(planPlaces(plan)).toMatchObject([{ id: 'main', name: 'Bed 1', slots: [a], marks: { [a]: [[1, 1]] } }]);
    expect(allSavedSpots(plan as never).map(spot => spot.key)).toEqual([`${a}:1:1:48:48:6:6`]);
  });
  it('keeps each place’s own size, plants and marks, with separate spot names', () => {
    const plan = readSavedBedPlan({ ...old, proMode: true, firstPlace: { id: 'main', kind: 'bed', name: 'Bed 1', reason: 'x' },
      extraPlaces: [{ id: 'p2', kind: 'bed', name: 'Bed 2', reason: 'y', bed: { ...bed(b), length: '8' }, slots: [b], marks: { [b]: [[2, 1]] } }] })!;
    expect(planPlaces(plan).map(place => [place.id, place.bed.length, place.slots])).toEqual([['main', '4', [a]], ['p2', '8', [b]]]);
    expect(allSavedSpots(plan as never).map(spot => spot.key)).toEqual([`${a}:1:1:48:48:6:6`, `place:p2:${b}:2:1:48:96:6:18`]);
  });
  it('refuses two places with the same id', () => {
    expect(readSavedBedPlan({ ...old, firstPlace: { id: 'main', kind: 'bed', name: 'Bed 1', reason: '' }, extraPlaces: [{ id: 'main', kind: 'bed', name: 'Bed 2', reason: '', bed: bed(b), slots: [b] }] })).toBeNull();
  });
});
