import { cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MasterCrop } from '@/hooks/useMasterCrops';
import { harvestDuration, howToStart, neighborNote } from '@/components/crop-oracle/gardenPlainWords';
import CustomPairingPanel from '@/components/crop-oracle/CustomPairingPanel';
import PlantingCalendar from '@/components/crop-oracle/PlantingCalendar';
import { getZoneAwarePlantingWindows } from '@/lib/frostDates';

Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true });
afterEach(cleanup);
const crop = (name: string, overrides: Partial<MasterCrop> = {}) => ({
  id: name, name, common_name: name, category: 'Sustenance', frequency_hz: 528,
  companion_crops: null, planting_season: null, propagation_method: null, harvest_days: null,
  ...overrides,
} as MasterCrop);
const plants = [crop('Tomato', { companion_crops: ['Basil'] }), crop('Basil'), crop('Potato'), crop('Lettuce')];
function pairing() { render(<CustomPairingPanel zoneColor="green" zoneName="Energy" availableCrops={plants} />); }
function space(n: number) { return screen.getByRole('region', { name: `Plant space ${n}` }); }
function choose(n: number, name: string) {
  fireEvent.click(within(space(n)).getByRole('button', { name: 'Choose a plant' }));
  fireEvent.change(screen.getByRole('textbox', { name: `Find a plant for space ${n}` }), { target: { value: name } });
  fireEvent.click(within(space(n)).getByRole('button', { name: new RegExp(`^${name} `) }));
}

describe('Readable planting information', () => {
  it.each([[60, 'About 2 months (60 days)'], [365, 'About 1 year (365 days)'], [14, 'About 14 days']] as const)('explains %i days honestly', (days, words) => {
    expect(harvestDuration(days)).toBe(words);
  });
  it('does not invent missing timing or a propagation method', () => {
    expect(harvestDuration(null)).toContain('Not listed');
    expect(howToStart(null)).toContain('Not listed');
    expect(howToStart('unknown')).toContain('Not listed');
  });
  it('shows seasons, not local months, without a zone', async () => {
    render(<PlantingCalendar crops={[crop('Lettuce', { planting_season: ['Spring'], harvest_days: 60 })]} labels={['The Star']} zoneColor="green" hardinessZone={null} />);
    await waitFor(() => expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === 'Planting seasons: Spring')).toBeVisible());
    expect(within(screen.getByRole('article')).getByText('About 2 months (60 days)', { exact: false })).toBeVisible();
    expect(screen.queryByText('The Star', { exact: false })).not.toBeInTheDocument();
  });
  it('keeps existing zone window estimates', async () => {
    const windows = getZoneAwarePlantingWindows(['Spring'], 8);
    expect(windows).toEqual([{ season: 'Spring', window: 'Mar–May' }]);
    render(<PlantingCalendar crops={[crop('Lettuce', { planting_season: ['Spring'], propagation_method: 'direct_sow' })]} labels={[]} zoneColor="green" hardinessZone={8} />);
    await waitFor(() => expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === 'When to plant (estimate): Spring: Mar–May')).toBeVisible());
    expect(screen.getByText('Put seeds in the soil outside.')).toBeVisible();
  });
});

describe('Practice plant neighbors', () => {
  it('uses either plant’s companion note and never promises growth', () => {
    expect(neighborNote(plants[1], [plants[0]])).toBe('Our garden notes list this as a neighbor for Tomato.');
    expect(neighborNote(plants[3], [plants[0]])).toBe('We do not have a neighbor note for this pair yet.');
  });
  it('allows choosing, changing and removing a plant', () => {
    pairing(); choose(1, 'Tomato');
    expect(screen.getByText('1 of 3 plants chosen')).toBeInTheDocument();
    fireEvent.click(within(space(1)).getByRole('button', { name: 'Change plant' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Find a plant for space 1' }), { target: { value: 'Basil' } });
    fireEvent.click(within(space(1)).getByRole('button', { name: /^Basil / }));
    expect(within(space(1)).getByText('Basil', { exact: true })).toBeInTheDocument();
    fireEvent.click(within(space(1)).getByRole('button', { name: 'Remove plant' }));
    expect(screen.getByText('0 of 3 plants chosen')).toBeInTheDocument();
  });
  it('hides duplicate and conflicting choices and keeps companion-first suggestions', () => {
    pairing(); choose(1, 'Tomato');
    fireEvent.click(within(space(2)).getByRole('button', { name: 'Choose a plant' }));
    expect(within(space(2)).queryByRole('button', { name: /^Tomato / })).not.toBeInTheDocument();
    expect(within(space(2)).queryByRole('button', { name: /^Potato / })).not.toBeInTheDocument();
    expect(within(space(2)).getByRole('button', { name: /^Basil / })).toBeInTheDocument();
    const candidates = within(space(2)).getAllByRole('button').filter(button => button.textContent?.startsWith('Basil') || button.textContent?.startsWith('Lettuce'));
    expect(candidates[0].textContent).toMatch(/^Basil/);
  });
  it('makes reordering possible without dragging', () => {
    pairing(); choose(1, 'Tomato'); choose(2, 'Basil');
    expect(screen.getByRole('button', { name: 'Move plant space 1 up' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Move plant space 2 up' }));
    expect(within(space(1)).getByText('Basil', { exact: true })).toBeInTheDocument();
    expect(within(space(2)).getByText('Tomato', { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Move plant space 1 down' }));
    expect(within(space(1)).getByText('Tomato', { exact: true })).toBeInTheDocument();
  });
  it('keeps two to thirteen spaces and distinct plant-space removal', () => {
    pairing();
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getByRole('button', { name: 'Add plant space' }));
    expect(screen.getByRole('button', { name: 'Add plant space' })).toBeDisabled();
    expect(screen.getByText('0 of 13 plants chosen')).toBeInTheDocument();
    for (let i = 0; i < 11; i++) fireEvent.click(within(space(1)).getByRole('button', { name: 'Remove plant space' }));
    expect(screen.getByText('0 of 2 plants chosen')).toBeInTheDocument();
    expect(within(space(1)).getByRole('button', { name: 'Remove plant space' })).toBeDisabled();
  });
  it('explains an empty search', () => {
    pairing();
    fireEvent.click(within(space(1)).getByRole('button', { name: 'Choose a plant' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Find a plant for space 1' }), { target: { value: 'not-a-plant' } });
    expect(screen.getByText('No plants found. Try another name. Some plants are left out of this list.')).toBeInTheDocument();
  });
});
