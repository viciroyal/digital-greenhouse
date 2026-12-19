import { renderGarden as render, resetGardenDevice } from './gardenTestProviders';
import { deviceRead } from '@/lib/deviceGarden';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import GardenToolLesson from '@/components/crop-oracle/GardenToolLesson';

afterEach(cleanup);
beforeEach(resetGardenDevice);

describe('Seed and tree shopping lists', () => {
  it.each(['propagation', 'hole'] as const)('%s shows supplies outside grown-up details and allows ticking and unticking', async tool => {
    render(<GardenToolLesson tool={tool} onClose={() => {}}><p>Technical instructions</p></GardenToolLesson>);
    await waitFor(() => expect(screen.queryByText("Loading shopping list…")).not.toBeInTheDocument());
    const items = screen.getAllByRole('checkbox');
    expect(items).toHaveLength(6);
    expect(items[0].closest('details')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('0 of 6 items ready');
    fireEvent.click(items[0]);
    await waitFor(() => expect(items[0]).toBeChecked());
    await waitFor(() => expect(items[0]).toBeEnabled());
    expect(screen.getByRole('status')).toHaveTextContent('1 of 6 items ready');
    fireEvent.click(items[0]);
    await waitFor(() => expect(items[0]).not.toBeChecked());
    expect(screen.getByRole('status')).toHaveTextContent('0 of 6 items ready');
    expect(screen.getByText('Technical instructions').closest('details')).not.toHaveAttribute('open');
  });

  it.each(['propagation', 'hole'] as const)('%s celebrates only after all supplies are ready', async tool => {
    render(<GardenToolLesson tool={tool} onClose={() => {}}><p>Details</p></GardenToolLesson>);
    await waitFor(() => expect(screen.queryByText("Loading shopping list…")).not.toBeInTheDocument());
    const items = screen.getAllByRole('checkbox');
    for (const item of items.slice(0, 5)) { fireEvent.click(item); await waitFor(() => expect(item).toBeChecked()); await waitFor(() => expect(item).toBeEnabled()); }
    expect(screen.queryByText(/Your supplies are ready!/)).not.toBeInTheDocument();
    fireEvent.click(items[5]);
    await waitFor(() => expect(items[5]).toBeChecked());
    expect(screen.getByText('Your supplies are ready! Show your list to a grown-up. Check together before you plant.')).toBeInTheDocument();
    await waitFor(() => expect(items[0]).toBeEnabled());
    fireEvent.click(items[0]);
    await waitFor(() => expect(items[0]).not.toBeChecked());
    expect(screen.queryByText(/Your supplies are ready!/)).not.toBeInTheDocument();
  });

  it('keeps seed and tree checkmarks separate and restores after closing', async () => {
    const { rerender, unmount } = render(<GardenToolLesson tool="propagation" onClose={() => {}}>Details</GardenToolLesson>);
    const seeds = await screen.findByRole('checkbox', { name: 'Seed packets' });
    fireEvent.click(seeds);
    await waitFor(() => expect(seeds).toBeChecked());
    rerender(<GardenToolLesson tool="hole" onClose={() => {}}>Details</GardenToolLesson>);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('0 of 6 items ready'));
    fireEvent.click(screen.getByRole('checkbox', { name: 'A young tree with its plant label' }));
    await waitFor(async () => expect(await deviceRead('tool:shopping:main:hole')).toMatchObject({ ready: ['tree'] }));
    unmount();
    render(<GardenToolLesson tool="hole" onClose={() => {}}>Details</GardenToolLesson>);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 of 6 items ready'));
  });

  it('keeps checkmarks when grown-up details are opened', async () => {
    render(<GardenToolLesson tool="propagation" onClose={() => {}}>Details</GardenToolLesson>);
    const seeds = await screen.findByRole('checkbox', { name: 'Seed packets' });
    fireEvent.click(seeds);
    fireEvent.click(screen.getByText('For grown-ups — more details'));
    await waitFor(() => expect(seeds).toBeChecked());
    expect(screen.getByRole('status')).toHaveTextContent('1 of 6 items ready');
  });
});