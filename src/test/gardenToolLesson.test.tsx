import { renderGarden as render, resetGardenDevice } from './gardenTestProviders';
import { fireEvent, screen, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GardenToolLesson from '@/components/crop-oracle/GardenToolLesson';

afterEach(cleanup);
beforeEach(resetGardenDevice);

describe('Practical garden tool lessons', () => {
  it('gives the bug tool its own touching and tasting warning', () => {
    render(<GardenToolLesson tool="scent" onClose={() => {}}><p>Helper plants</p></GardenToolLesson>);
    expect(screen.getByText('Ask a grown-up before touching or tasting a plant. Watch insects without touching them.')).toBeInTheDocument();
    expect(screen.queryByText(/soil additives, mixtures and purchases/)).not.toBeInTheDocument();
  });
  it.each(['soil', 'propagation', 'hole', 'suppliers'] as const)('keeps %s technical instructions in closed grown-up details', tool => {
    render(<GardenToolLesson tool={tool} onClose={() => {}}><p>Technical instructions</p></GardenToolLesson>);
    const details = screen.getByText('Technical instructions').closest('details');
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute('open');
  });

  it('shows planting information without requiring grown-up details to be opened', () => {
    render(<GardenToolLesson tool="calendar" onClose={() => {}}><p>Planting months</p></GardenToolLesson>);
    expect(screen.getByText('Planting months').closest('details')).toBeNull();
  });

  it('returns to the garden plan when the child chooses Back', () => {
    const onClose = vi.fn();
    render(<GardenToolLesson tool="pairing" onClose={onClose}><p>Plant neighbors</p></GardenToolLesson>);
    fireEvent.click(screen.getByRole('button', { name: '← Back to my garden plan' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});