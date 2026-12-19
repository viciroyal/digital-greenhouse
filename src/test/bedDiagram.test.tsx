import { describe, expect, it } from 'vitest';
import { bedRulerTicks, buildBedDiagram, feetAndInches, measuredSpot } from '@/components/crop-oracle/bedDiagram';
import { emptyBed, reconcileBed, type BedPlant } from '@/components/crop-oracle/bedEstimate';

const plants: BedPlant[] = [{ id: 'a', name: 'Lettuce', spacing_inches: '12' }, { id: 'b', name: 'Kale', spacing_inches: '18' }];
const settings = () => reconcileBed({ ...emptyBed(), width: '4', length: '4' }, plants);
describe('Saved bed diagram placement', () => {
  it('measures each row and column from the whole bed edges, including later strips', () => {
    const result = buildBedDiagram(settings(), plants);
    expect(measuredSpot(result.strips[0], 4, 2)).toEqual({ x: 18, y: 42 });
    expect(measuredSpot(result.strips[1], 2, 1)).toEqual({ x: 36, y: 33 });
    expect(feetAndInches(36)).toBe('3 ft 0 in');
    expect(feetAndInches(33)).toBe('2 ft 9 in');
    for (const strip of result.strips) {
      for (let row = 1; row <= strip.rows; row++) {
        for (let column = 1; column <= strip.columns; column++) {
          const spot = measuredSpot(strip, row, column)!;
          expect(spot.x).toBeGreaterThan(strip.x);
          expect(spot.x).toBeLessThan(strip.x + strip.width);
          expect(spot.y).toBeLessThan(result.length);
        }
      }
    }
  });
  it('never gives a position for invalid row or column choices or unknown spacing', () => {
    const strip = buildBedDiagram(settings(), plants).strips[0];
    for (const [row, column] of [[0, 1], [5, 1], [1, 3], [1.5, 1], [1, NaN]]) {
      expect(measuredSpot(strip, row, column)).toBeNull();
    }
    expect(measuredSpot(buildBedDiagram(settings(), [{ ...plants[0], spacing_inches: null }]).strips[0], 1, 1)).toBeNull();
  });
  it('formats tape measurements to eighth inches without rounding 12 inches into the wrong foot', () => {
    expect(feetAndInches(0)).toBe('0 ft 0 in');
    expect(feetAndInches(18.25)).toBe('1 ft 6¼ in');
    expect(feetAndInches(11.99)).toBe('1 ft 0 in');
    expect(feetAndInches(8)).toBe('0 ft 8 in');
    expect(feetAndInches(8.333333)).toBe('0 ft 8⅜ in');
  });
  it('keeps rulers bounded while showing the exact final edge on custom beds', () => {
    expect(bedRulerTicks(30)).toEqual([0, 12, 24, 30]);
    expect(bedRulerTicks(48)).toEqual([0, 12, 24, 36, 48]);
    expect(bedRulerTicks(12000).length).toBeLessThanOrEqual(11);
    expect(bedRulerTicks(0)).toEqual([]);
  });
  it('matches the equal-strip estimate with multiple plants and keeps every spot in its strip', () => {
    const result = buildBedDiagram(settings(), plants);
    expect(result.strips.map(s => s.columns * s.rows)).toEqual([8, 2]);
    expect(result.estimate.spotsTotal).toBe(10);
    for (const s of result.strips) {
      expect(s.firstX).toBeGreaterThan(s.x);
      expect(s.firstX + (s.columns - 1) * s.spacing!).toBeLessThan(s.x + s.width);
      expect(s.firstY + (s.rows - 1) * s.spacing!).toBeLessThan(result.length);
    }
  });
  it('uses saved checked spacing and does not change the saved bed when drawing', () => {
    const bed = settings(); bed.choices.b.spacing = '12';
    const saved = JSON.stringify(bed);
    const result = buildBedDiagram(bed, plants);
    expect(result.strips.map(s => [s.firstX, s.firstY, s.columns, s.rows])).toEqual([[6,6,2,4],[30,6,2,4]]);
    expect(result.estimate.spotsTotal).toBe(16);
    expect(JSON.stringify(bed)).toBe(saved);
  });
  it('uses only included plants and centers unused room around the planting grid', () => {
    const bed = settings(); bed.choices.b.included = false; bed.choices.a.spacing = '18';
    const result = buildBedDiagram(bed, plants);
    expect(result.strips).toHaveLength(1);
    expect(result.strips[0]).toMatchObject({ firstX: 15, firstY: 15, columns: 2, rows: 2, spots: 4 });
  });
  it('does not invent positions for unknown spacing, invalid size, or a strip that is too small', () => {
    const unknown = [{ ...plants[0], spacing_inches: null }];
    expect(buildBedDiagram(settings(), unknown).strips[0].columns).toBe(0);
    const bed = settings(); bed.width = '1';
    expect(buildBedDiagram(bed, plants).strips.map(s => s.spots)).toEqual([0,0]);
    bed.width = '';
    expect(buildBedDiagram(bed, plants).estimate.validSize).toBe(false);
  });
});
import { buildGardenLayout, cleanMarks, countMarks, markWholeStrip, toggleMark, MAX_BED_MARKS, type BedMarks } from '@/components/crop-oracle/bedDiagram';
import { readSavedBedPlan } from '@/components/crop-oracle/savedBedPlan';

describe('Garden layout from marked spots', () => {
  it('places each marked plant at its real distance from the bed edges', () => {
    const { strips } = buildBedDiagram(settings(), plants);
    let marks: BedMarks = toggleMark({}, 'a', 4, 2);
    marks = toggleMark(marks, 'b', 2, 1);
    const layout = buildGardenLayout(strips, marks);
    expect(layout.total).toBe(2);
    expect(layout.groups.map(g => [g.strip.plant.name, g.spots])).toEqual([
      ['Lettuce', [{ row: 4, column: 2, x: 18, y: 42 }]],
      ['Kale', [{ row: 2, column: 1, x: 36, y: 33 }]],
    ]);
  });
  it('marks and unmarks one spot, and marks every spot of a plant strip', () => {
    const { strips } = buildBedDiagram(settings(), plants);
    const once = toggleMark({}, 'a', 1, 1);
    expect(toggleMark(once, 'a', 1, 1).a).toEqual([]);
    expect(buildGardenLayout(strips, markWholeStrip(once, strips[0])).groups[0].spots).toHaveLength(8);
  });
  it('drops marks that are no longer real spots, repeated marks, and unknown plants', () => {
    const { strips } = buildBedDiagram(settings(), plants);
    expect(cleanMarks({ a: [[4, 2], [4, 2], [5, 1], [1, 3]], zz: [[1, 1]], b: [] }, strips)).toEqual({ a: [[4, 2]] });
    const small = settings(); small.length = '2';
    expect(cleanMarks({ a: [[4, 2], [1, 1]] }, buildBedDiagram(small, plants).strips)).toEqual({ a: [[1, 1]] });
  });
  it('never holds more marks than can be saved', () => {
    const big = reconcileBed({ ...emptyBed(), width: '40', length: '40' }, [plants[0]]);
    const strip = buildBedDiagram(big, [plants[0]]).strips[0];
    expect(markWholeStrip({}, strip)).toEqual({});
    const fullMarks: BedMarks = { a: Array.from({ length: MAX_BED_MARKS }, (_, i) => [1 + Math.floor(i / 40), 1 + i % 40] as [number, number]) };
    expect(countMarks(toggleMark(fullMarks, 'a', 40, 40))).toBe(MAX_BED_MARKS);
  });
  it('saves marks with the bed plan and still reads plans saved before marks existed', () => {
    const id = '12345678-1234-4234-8234-123456789012';
    const plan = { bed: { width: '4', length: '4', custom: false, choices: { [id]: { included: true, start: 'seeds', spacing: '12' } } }, environment: 'raised-bed', zoneHz: [639], proMode: false, hardinessZone: null, hardinessSubZone: null, selectedState: null, slots: [id] };
    expect(readSavedBedPlan(plan)).not.toBeNull();
    expect(readSavedBedPlan({ ...plan, marks: { [id]: [[1, 2], [3, 4]] } })!.marks).toEqual({ [id]: [[1, 2], [3, 4]] });
    expect(readSavedBedPlan({ ...plan, marks: { [id]: [[0, 2]] } })).toBeNull();
    expect(readSavedBedPlan({ ...plan, marks: { [id]: [[1.5, 2]] } })).toBeNull();
    expect(readSavedBedPlan({ ...plan, marks: { 'not-an-id': [[1, 2]] } })).toBeNull();
  });
});
