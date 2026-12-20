import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import StudioIntake from '@/pages/StudioIntake';
import FirstGarden from '@/pages/FirstGarden';

vi.mock('@/components/GlobalNav', () => ({ NavButtons: () => null }));
vi.mock('@/hooks/useGardenNext', () => ({ useGardenNext: () => ({ hasGarden: false }) }));
vi.mock('@/hooks/useMasterCrops', () => ({ useMasterCrops: () => ({ data: [], isLoading: false }) }));
vi.mock('framer-motion', async () => {
  const React = await import('react');
  const cache = new Map();
  return {
    AnimatePresence: ({ children }: any) => children,
    motion: new Proxy({}, { get: (_, tag: string) => {
      if (!cache.has(tag)) cache.set(tag, React.forwardRef(({ initial, animate, exit, transition, ...props }: any, ref) => React.createElement(tag, { ...props, ref })));
      return cache.get(tag);
    } }),
  };
});

afterEach(cleanup);
function Destination() {
  const { state } = useLocation();
  return <output aria-label="Chosen plan">{JSON.stringify(state)}</output>;
}
function open(planner: 'studio' | 'first') {
  render(<MemoryRouter><Routes><Route path="/" element={planner === 'studio' ? <StudioIntake /> : <FirstGarden />} /><Route path="/crop-oracle" element={<Destination />} /></Routes></MemoryRouter>);
}
function pick(name: string) {
  const scope = name === '^Back$' ? within(screen.getByRole('banner')) : screen;
  fireEvent.click(scope.getByRole('button', { name: new RegExp(name) }));
}

describe.each(['studio', 'first'] as const)('%s one-tap questions', planner => {
  it('advances single choices and allows Back to change the answer', () => {
    open(planner);
    expect(screen.queryByRole('button', { name: /^Next$/ })).not.toBeInTheDocument();
    pick(planner === 'studio' ? '^Pots' : '^Window');
    expect(screen.getByRole('heading', { name: /How much sunshine/ })).toBeInTheDocument();
    pick('^Back$');
    pick('^Garden Box');
    pick('^Lots of Sun');
    expect(screen.getByRole('heading', { name: 'What do you want to grow?' })).toBeInTheDocument();
  });
  it('stays on multiple choices until Next and keeps both picks', () => {
    open(planner);
    pick('^Garden Box'); pick('^Lots of Sun');
    pick(planner === 'studio' ? '^Root Crops' : '^Salad');
    pick(planner === 'studio' ? '^Summer Crops' : '^Dinner Veggies');
    expect(screen.getByText('2 picked')).toBeInTheDocument();
    pick('^Next$');
    expect(screen.getByRole('heading', { name: 'Where do you live?' })).toBeInTheDocument();
    pick('^Back$');
    expect(screen.getByText('2 picked')).toBeInTheDocument();
  });
  it('opens the garden on state selection with the chosen zone', () => {
    open(planner);
    pick('^Garden Box'); pick('^Lots of Sun');
    pick(planner === 'studio' ? '^Root Crops' : '^Salad'); pick('^Next$');
    if (planner === 'studio') pick('^Tap to pick your state$');
    pick('^Alabama');
    if (planner === 'studio') {
      const chosen = JSON.parse(screen.getByLabelText('Chosen plan').textContent!);
      expect(chosen).toMatchObject({ environment: 'raised-bed', sun: 'full', zoneHz: [396], hardinessZone: 8 });
    } else {
      expect(screen.queryByRole('heading', { name: 'Where do you live?' })).not.toBeInTheDocument();
      expect(screen.getByText(/Zone 8a.*AL/)).toBeInTheDocument();
    }
  });
});
