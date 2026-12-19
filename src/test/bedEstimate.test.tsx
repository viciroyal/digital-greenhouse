import { renderGarden as render, resetGardenDevice } from './gardenTestProviders';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within, waitFor } from '@testing-library/react';
import { emptyBed, estimateBed, parseSpacing, reconcileBed, type BedPlant } from '@/components/crop-oracle/bedEstimate';
import BeforePlantingChecklist from '@/components/crop-oracle/BeforePlantingChecklist';
import GardenToolLesson from '@/components/crop-oracle/GardenToolLesson';

afterEach(cleanup);
beforeEach(resetGardenDevice);
const plants: BedPlant[] = [{ id: 'a', name: 'Lettuce', spacing_inches: '12' }, { id: 'b', name: 'Kale', spacing_inches: '12' }];
const bed = (crops = plants, width = '4', length = '4') => reconcileBed({ ...emptyBed(), width, length }, crops);

describe('Equal-strip bed estimates', () => {
  it('fits 16 plants in one 4 by 4 bed but does not assume a seed-starting choice', () => {
    const settings = bed([plants[0]]);
    expect(estimateBed(settings, [plants[0]]).spotsTotal).toBe(16);
    expect(estimateBed(settings, [plants[0]]).seedsComplete).toBe(false);
    settings.choices.a.start = 'seeds';
    expect(estimateBed(settings, [plants[0]]).seedsTotal).toBe(16);
  });
  it('splits a shared 4 by 4 bed into two strips: 8 plants per type, not 16 each', () => {
    const settings = bed();
    settings.choices.a.start = settings.choices.b.start = 'seeds';
    const result = estimateBed(settings, plants);
    expect(result.rows.map(row => row.spots)).toEqual([8, 8]);
    expect(result.spotsTotal).toBe(16);
    expect(result.seedsTotal).toBe(16);
    expect(result.seedsComplete).toBe(true);
  });
  it('rounds down with mixed spacing and fractional dimensions', () => {
    const crops = [plants[0], { ...plants[1], spacing_inches: '18' }];
    expect(estimateBed(bed(crops, '4', '4.5'), crops).rows.map(row => row.spots)).toEqual([8, 3]);
    expect(estimateBed(bed([plants[0]], '2.5', '2.5'), [plants[0]]).spotsTotal).toBe(4);
  });
  it('does not double-count duplicates or force a plant into a narrow strip', () => {
    expect(estimateBed(bed(), [plants[0], plants[0], plants[1]]).spotsTotal).toBe(16);
    expect(estimateBed(bed(plants, '1', '4'), plants).rows.map(row => row.spots)).toEqual([0,0]);
  });
  it('does not calculate a bed with no selected plants or unsafe quantities', () => {
    const settings = bed();
    settings.choices.a.included = settings.choices.b.included = false;
    expect(estimateBed(settings, plants).rows).toHaveLength(0);
    expect(estimateBed(settings, plants).seedsComplete).toBe(false);
    const huge = estimateBed(bed(plants, '99999999999999999', '99999999999999999'), plants);
    expect(huge.rows.every(row => row.spots === null)).toBe(true);
    expect(huge.spotsTotal).toBe(0);
  });
  it('uses the larger clear range value and rejects ambiguous spacing', () => {
    expect(parseSpacing('12–18 inches')).toBe(18);
    expect(parseSpacing('6-12"')).toBe(12);
    expect(parseSpacing('18″')).toBe(18);
    expect(parseSpacing('12 x 24')).toBeNull();
    expect(parseSpacing('about 12')).toBeNull();
    expect(parseSpacing('0')).toBeNull();
    expect(parseSpacing(null)).toBeNull();
  });
  it('shows partial totals for missing spacing and accepts a checked override only for the estimate', () => {
    const crops = [plants[0], { ...plants[1], spacing_inches: null }];
    const settings = bed(crops);
    expect(estimateBed(settings, crops).spotsTotal).toBe(8);
    expect(estimateBed(settings, crops).spotsComplete).toBe(false);
    settings.choices.b.spacing = '12';
    expect(estimateBed(settings, crops).spotsComplete).toBe(true);
    expect(crops[1].spacing_inches).toBeNull();
    settings.choices.b.spacing = '-1';
    expect(estimateBed(settings, crops).rows[1].spots).toBeNull();
  });
  it.each(['', '0', '-4', 'Infinity', 'NaN', 'abc', '1e309'])('does not retain counts for invalid dimension %s', width => {
    const result = estimateBed(bed(plants, width), plants);
    expect(result.validSize).toBe(false);
    expect(result.spotsComplete).toBe(false);
    expect(result.rows.every(row => row.spots === null)).toBe(true);
  });
  it('excludes small plants and special starts from seed totals with no added allowance', () => {
    const settings = bed();
    settings.choices.a.start = 'seeds';
    settings.choices.b.start = 'starts';
    const result = estimateBed(settings, plants);
    expect(result.seedsTotal).toBe(8);
    expect(result.startsTotal).toBe(8);
    expect(result.seedsComplete).toBe(true);
    const tree = { ...plants[0], growth_habit: 'tree' };
    expect(estimateBed(settings, [tree]).rows[0].seeds).toBeNull();
    expect(estimateBed(settings, [tree]).seedsComplete).toBe(false);
  });
  it('keeps unchanged choices, removes outdated crops, and includes new crops without assuming seeds', () => {
    const settings = bed();
    settings.choices.a.included = false;
    settings.choices.b.start = 'starts';
    const updated = reconcileBed(settings, [plants[1], { ...plants[0], id: 'new' }]);
    expect(updated.choices.a).toBeUndefined();
    expect(updated.choices.b.start).toBe('starts');
    expect(updated.choices.new).toEqual({ included: true, start: '', spacing: '' });
    expect(emptyBed().width).toBe('');
  });
});

function SharedBed() {
  const [settings, setSettings] = useState(() => reconcileBed(emptyBed(), [plants[0]]));
  const [tool, setTool] = useState(false);
  const props = { plants: [plants[0]], settings, onChange: setSettings, estimate: estimateBed(settings, [plants[0]]) };
  return <><BeforePlantingChecklist bed={props} /><button onClick={() => setTool(true)}>Open seeds</button><button onClick={() => setSettings(reconcileBed(emptyBed(), [plants[0]]))}>New plan</button>{tool && <GardenToolLesson tool="propagation" bed={props} onClose={() => setTool(false)}>Technical details</GardenToolLesson>}</>;
}

describe('Shared bed picker and shopping quantities', () => {
  it('shares sizes and starting choices between Before planting and the seed tool, keeps settings on close, and resets for a new plan', async () => {
    render(<SharedBed />);
    const before = within(screen.getByRole('region', { name: 'Before I plant' }));
    fireEvent.click(before.getByRole('button', { name: '4 × 4 feet' }));
    fireEvent.click(before.getByRole('button', { name: 'Seeds' }));
    expect(before.getByText('Plan for 16 seeds.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Open seeds'));
    const lesson = within(screen.getByRole('region', { name: 'Start my seeds lesson' }));
    expect(lesson.getByText('Plan for 16 seeds.')).toBeInTheDocument();
    fireEvent.click(lesson.getByRole('button', { name: '4 × 8 feet' }));
    expect(before.getByText('Plan for 32 seeds.')).toBeInTheDocument();
    fireEvent.click(lesson.getByRole('button', { name: '← Back to my garden plan' }));
    expect(before.getByText('Plan for 32 seeds.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('New plan'));
    expect(before.queryByText('Plan for 32 seeds.')).not.toBeInTheDocument();
    expect(before.getByText('Choose a bed size, or enter a positive width and length.')).toBeInTheDocument();
  });
  it('clears only seed-packets readiness when quantities change, and does not tick gardening jobs', async () => {
    render(<SharedBed />);
    const before = within(screen.getByRole('region', { name: 'Before I plant' }));
    fireEvent.click(before.getByRole('button', { name: '4 × 4 feet' }));
    fireEvent.click(before.getByRole('button', { name: 'Seeds' }));
    fireEvent.click(screen.getByText('Open seeds'));
    const lesson = within(screen.getByRole('region', { name: 'Start my seeds lesson' }));
    const seeds = await lesson.findByRole('checkbox', { name: 'Seed packets' });
    const water = lesson.getByRole('checkbox', { name: 'A small watering can' });
    fireEvent.click(seeds);
    await waitFor(() => expect(seeds).toBeChecked());
    await waitFor(() => expect(seeds).toBeEnabled());
    fireEvent.click(water);
    await waitFor(() => expect(water).toBeChecked());
    await waitFor(() => expect(water).toBeEnabled());
    fireEvent.click(lesson.getByRole('button', { name: '4 × 8 feet' }));
    expect(seeds).not.toBeChecked();
    expect(water).toBeChecked();
    expect(before.getByRole('checkbox', { name: '1. Check when to plant' })).not.toBeChecked();
  });
  it('does not offer seed shopping for trees, and invalid custom input removes stale totals', () => {
    const settings = bed([{ ...plants[0], growth_habit: 'tree' }]);
    const tree = [{ ...plants[0], growth_habit: 'tree' }];
    const props = { plants: tree, settings, onChange: () => {}, estimate: estimateBed(settings, tree) };
    const { unmount } = render(<BeforePlantingChecklist bed={props} />);
    expect(screen.getByRole('button', { name: 'Seeds' })).toBeDisabled();
    unmount();
    render(<SharedBed />);
    fireEvent.click(screen.getByRole('button', { name: '4 × 4 feet' }));
    fireEvent.click(screen.getByRole('button', { name: 'My own size' }));
    fireEvent.change(screen.getByLabelText('Bed width in feet'), { target: { value: '0' } });
    expect(screen.queryByText('About 16 plants fit.')).not.toBeInTheDocument();
  });
});