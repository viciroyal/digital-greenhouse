import { describe, expect, it } from 'vitest';
import { buildBedDiagram } from '@/components/crop-oracle/bedDiagram';
import { emptyBed, reconcileBed, type BedPlant } from '@/components/crop-oracle/bedEstimate';

const plants: BedPlant[] = [{ id: 'a', name: 'Lettuce', spacing_inches: '12' }, { id: 'b', name: 'Kale', spacing_inches: '18' }];
const settings = () => reconcileBed({ ...emptyBed(), width: '4', length: '4' }, plants);
describe('Saved bed diagram placement', () => {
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