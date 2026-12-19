import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import GardenToolLesson from '@/components/crop-oracle/GardenToolLesson';

afterEach(cleanup);

describe('Seed and tree shopping lists', () => {
  it.each(['propagation', 'hole'] as const)('%s shows supplies outside grown-up details and allows ticking and unticking', tool => {
    render(<GardenToolLesson tool={tool} onClose={() => {}}><p>Technical instructions</p></GardenToolLesson>);
    const items = screen.getAllByRole('checkbox');
    expect(items).toHaveLength(6);
    expect(items[0].closest('details')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('0 of 6 items ready');
    fireEvent.click(items[0]);
    expect(items[0]).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('1 of 6 items ready');
    fireEvent.click(items[0]);
    expect(items[0]).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('0 of 6 items ready');
    expect(screen.getByText('Technical instructions').closest('details')).not.toHaveAttribute('open');
  });

  it.each(['propagation', 'hole'] as const)('%s celebrates only after all supplies are ready', tool => {
    render(<GardenToolLesson tool={tool} onClose={() => {}}><p>Details</p></GardenToolLesson>);
    const items = screen.getAllByRole('checkbox');
    items.slice(0, 5).forEach(item => fireEvent.click(item));
    expect(screen.queryByText(/Your supplies are ready!/)).not.toBeInTheDocument();
    fireEvent.click(items[5]);
    expect(screen.getByText('Your supplies are ready! Show your list to a grown-up. Check together before you plant.')).toBeInTheDocument();
    fireEvent.click(items[0]);
    expect(screen.queryByText(/Your supplies are ready!/)).not.toBeInTheDocument();
  });

  it('keeps seed and tree checkmarks separate and resets after closing', () => {
    const { rerender, unmount } = render(<GardenToolLesson tool="propagation" onClose={() => {}}>Details</GardenToolLesson>);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Seed packets' }));
    rerender(<GardenToolLesson tool="hole" onClose={() => {}}>Details</GardenToolLesson>);
    expect(screen.getByRole('status')).toHaveTextContent('0 of 6 items ready');
    fireEvent.click(screen.getByRole('checkbox', { name: 'A young tree with its plant label' }));
    unmount();
    render(<GardenToolLesson tool="hole" onClose={() => {}}>Details</GardenToolLesson>);
    expect(screen.getByRole('status')).toHaveTextContent('0 of 6 items ready');
  });

  it('keeps checkmarks when grown-up details are opened', () => {
    render(<GardenToolLesson tool="propagation" onClose={() => {}}>Details</GardenToolLesson>);
    const seeds = screen.getByRole('checkbox', { name: 'Seed packets' });
    fireEvent.click(seeds);
    fireEvent.click(screen.getByText('For grown-ups — more details'));
    expect(seeds).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('1 of 6 items ready');
  });
});