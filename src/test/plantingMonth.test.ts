import { describe, expect, it } from 'vitest';
import { cropFitsPlantingMonth, getPlantingWindow, plantingMonthsForSeason, plantingWindowText } from '@/lib/frostDates';
import { readSavedBedPlan } from '@/components/crop-oracle/savedBedPlan';

describe('plants that fit the chosen planting month', () => {
  it('shows a spring plant in zone 8 only in its March to May window', () => {
    expect(getPlantingWindow('Spring', 8)).toBe('Mar–May');
    expect(cropFitsPlantingMonth(['Spring'], 3, 8)).toBe(true);
    expect(cropFitsPlantingMonth(['Spring'], 5, 8)).toBe(true);
    expect(cropFitsPlantingMonth(['Spring'], 2, 8)).toBe(false);
    expect(cropFitsPlantingMonth(['Spring'], 6, 8)).toBe(false);
  });
  it('hides a plant whose listed seasons do not include the month', () => {
    expect(cropFitsPlantingMonth(['Fall'], 3, 8)).toBe(false);
    expect(cropFitsPlantingMonth(['Spring', 'Fall'], 9, 8)).toBe(true);
    expect(cropFitsPlantingMonth(['SPRING'], 4, 8)).toBe(true);
  });
  it('never confirms a plant with no listed planting season', () => {
    expect(cropFitsPlantingMonth(null, 4, 8)).toBe(false);
    expect(cropFitsPlantingMonth([], 4, null)).toBe(false);
  });
  it('carries a winter window across the new year', () => {
    expect(plantingMonthsForSeason('Winter', 8)).toEqual([10, 11, 0, 1]);
    expect(cropFitsPlantingMonth(['Winter'], 1, 8)).toBe(true);
    expect(cropFitsPlantingMonth(['Winter'], 12, 8)).toBe(true);
    expect(cropFitsPlantingMonth(['Winter'], 3, 8)).toBe(false);
  });
  it('fits every month in a year-round zone', () => {
    for (let month = 1; month <= 12; month++) expect(cropFitsPlantingMonth(['Spring'], month, 11)).toBe(true);
  });
  it('uses general season months when no growing zone is chosen', () => {
    expect(cropFitsPlantingMonth(['Spring'], 4, null)).toBe(true);
    expect(cropFitsPlantingMonth(['Spring'], 7, null)).toBe(false);
    expect(cropFitsPlantingMonth(['Late summer'], 9, null)).toBe(true);
    expect(plantingWindowText(['Spring', 'Fall'], null)).toBe('Mar–May · Sep–Nov');
    expect(plantingWindowText(['Spring', 'Fall'], 8)).toBe('Mar–May · Aug–Oct');
  });
  it('moves the window later in a colder zone', () => {
    expect(cropFitsPlantingMonth(['Spring'], 3, 4)).toBe(false);
    expect(cropFitsPlantingMonth(['Spring'], 6, 4)).toBe(true);
  });
});

describe('planting month in a saved garden', () => {
  const id = '11111111-1111-4111-8111-111111111111';
  const old = { bed: { width: '4', length: '4', custom: false, choices: { [id]: { included: true, start: 'seeds', spacing: '12' } } }, environment: 'raised-bed', zoneHz: [639], proMode: false,
    hardinessZone: 8, hardinessSubZone: '8a', selectedState: 'Alabama', slots: [id] };
  it('opens an older garden saved without a month', () => {
    expect(readSavedBedPlan(old)).not.toBeNull();
    expect(readSavedBedPlan(old)?.plantingMonth).toBeUndefined();
  });
  it('keeps a chosen month and rejects one that is not a real month', () => {
    expect(readSavedBedPlan({ ...old, plantingMonth: 3 })?.plantingMonth).toBe(3);
    expect(readSavedBedPlan({ ...old, plantingMonth: 13 })).toBeNull();
    expect(readSavedBedPlan({ ...old, plantingMonth: 0 })).toBeNull();
  });
});
