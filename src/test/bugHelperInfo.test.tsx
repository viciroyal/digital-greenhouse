import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { bugHelperInfo, simplePlantName } from '@/components/crop-oracle/bugHelperInfo';
import ScentCorridorPanel from '@/components/crop-oracle/ScentCorridorPanel';
import type { MasterCrop } from '@/hooks/useMasterCrops';

afterEach(cleanup);
const crop = (id: string, overrides: Partial<MasterCrop> = {}) => ({
  id, name: id, common_name: id, frequency_hz: 528, category: 'Dye/Fiber/Aromatic',
  guild_role: 'Sentinel', library_note: null, ...overrides,
} as MasterCrop);

describe('Bug helper explanations', () => {
  it.each([null, 'Sentinel', 'Mosquito, deer and rabbits', 'Needs a cross-pollinator.'])('does not invent bug protection from %s', note => {
    expect(bugHelperInfo(note).help).toContain('Our notes do not explain its job with bugs yet.');
  });
  it('uses an explicit helpful-insect note without promising pest protection', () => {
    expect(bugHelperInfo('Living mulch, attracts pollinators.').help).toBe('Its flowers may bring bees and other helpful insects to your garden.');
  });
  it('distinguishes soil cover from a bug benefit', () => {
    expect(bugHelperInfo('Food Forest Ground Cover.').help).toContain('Our notes do not tell us how it helps with bugs.');
  });
  it('does not turn insecticide notes into child spray instructions', () => {
    const info = bugHelperInfo('Source of natural pyrethrin insecticide');
    expect(info.help).toContain('growing this plant may not keep bugs away');
    expect(info.activity).toContain('Do not make bug sprays');
  });
  it('keeps a simple display name without changing the exact source name', () => {
    const source = crop('bee', { common_name: 'Bee Balm (Scarlet)' });
    expect(simplePlantName(source)).toBe('Bee Balm');
    expect(source.common_name).toBe('Bee Balm (Scarlet)');
  });
});

describe('Bug helper learning cards', () => {
  it('offers a friendly empty group without inventing plants', () => {
    render(<ScentCorridorPanel frequencyHz={528} zoneColor="green" zoneName="Energy" allCrops={[]} chordCrops={[]} />);
    expect(screen.getAllByText('No helper plants in this group yet. Try another group.')).toHaveLength(3);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
  it('preserves frequency filtering and marks plants already in the garden', () => {
    const current = crop('My plant');
    render(<ScentCorridorPanel frequencyHz={528} zoneColor="green" zoneName="Energy" allCrops={[current, crop('Other group', { frequency_hz: 396 })]} chordCrops={[current]} />);
    expect(screen.getByRole('article', { name: 'My plant' })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Other group' })).not.toBeInTheDocument();
    expect(screen.getByText('Already in your garden')).toBeInTheDocument();
  });
  it('shows three plants first and keeps the rest available', () => {
    render(<ScentCorridorPanel frequencyHz={528} zoneColor="green" zoneName="Energy" allCrops={[1, 2, 3, 4].map(n => crop(`Plant ${n}`))} chordCrops={[]} />);
    expect(screen.queryByRole('article', { name: 'Plant 4' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'See more plants (1 more)' }));
    expect(screen.getByRole('article', { name: 'Plant 4' })).toBeInTheDocument();
  });
  it('opens a learning activity and preserves full identification in grown-up details', () => {
    render(<ScentCorridorPanel frequencyHz={528} zoneColor="green" zoneName="Energy" allCrops={[crop('bee', { common_name: 'Bee Balm (Scarlet)', library_note: 'Pollinator magnet.' })]} chordCrops={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Learn about Bee Balm' }));
    expect(screen.getByText('Look for insects visiting the flowers. Watch without touching.')).toBeVisible();
    const details = screen.getByText('For grown-ups — plant details').closest('details')!;
    expect(details).not.toHaveAttribute('open');
    expect(within(details).getByText('Bee Balm (Scarlet)', { exact: false })).toBeInTheDocument();
  });
});
