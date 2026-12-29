import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import StudioIntake from '@/pages/StudioIntake';
import FirstGarden from '@/pages/FirstGarden';

vi.mock('@/components/GlobalNav', () => ({ NavButtons: () => null }));
vi.mock('@/hooks/useGardenNext', () => ({ useGardenNext: () => ({ hasGarden: false }) }));
const crops = vi.hoisted(() => ({ list: [] as any[] | undefined, isFetching: false, refetch: vi.fn() }));
vi.mock('@/hooks/useMasterCrops', () => ({ useMasterCrops: () => ({ data: crops.list, isFetching: crops.isFetching, refetch: crops.refetch }) }));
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

afterEach(() => { cleanup(); crops.list = []; crops.isFetching = false; crops.refetch.mockReset(); });
const crop = (name: string, seasons: string[] | null) => ({ id: name.toLowerCase(), name, common_name: name, scientific_name: name, category: 'Sustenance', growth_habit: 'herb', spacing_inches: '6',
  harvest_days: 40, planting_season: seasons, companion_crops: null, hardiness_zone_min: 3, hardiness_zone_max: 10, min_container_gal: 1, propagation_method: 'direct_sow', frequency_hz: 639 });
function Destination() {
  const { state } = useLocation();
  return <output aria-label="Chosen plan">{JSON.stringify(state)}</output>;
}
let view: ReturnType<typeof render>;
const app = (planner: 'studio' | 'first') => <MemoryRouter><Routes><Route path="/" element={planner === 'studio' ? <StudioIntake /> : <FirstGarden />} /><Route path="/crop-oracle" element={<Destination />} /></Routes></MemoryRouter>;
function open(planner: 'studio' | 'first') { view = render(app(planner)); }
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
  it('starts the next question at its heading after a scrolled answer', () => {
    open(planner);
    const area = document.querySelector('.scene-step-page > .page-shell:last-child') as HTMLDivElement;
    expect(area).not.toBeNull();
    area.scrollTop = 100;
    pick(planner === 'studio' ? '^Pots' : '^Window');
    expect(area.scrollTop).toBe(0);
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
      expect(screen.getByRole('heading', { name: 'When will you plant?' })).toBeInTheDocument();
      expect(screen.getByText('Step 5 of 5')).toBeInTheDocument();
      pick('^March$');
      expect(screen.queryByRole('heading', { name: 'When will you plant?' })).not.toBeInTheDocument();
      expect(screen.getByText(/Zone 8a.*AL/)).toBeInTheDocument();
      expect(screen.getByText('Planting in March')).toBeInTheDocument();
    }
  });
});

describe('My First Garden planting month', () => {
  const answer = (month: string) => {
    open('first');
    pick('^Garden Box'); pick('^Lots of Sun'); pick('^Salad'); pick('^Next$'); pick('^Alabama'); pick(`^${month}$`);
  };
  it('shows only plants that fit the chosen month and carries the month into the garden plan', () => {
    crops.list = [crop('Lettuce', ['Spring']), crop('Spinach', ['Fall']), crop('Arugula', null)];
    answer('March');
    expect(screen.getByRole('button', { name: '1. Lettuce' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Spinach/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Arugula/ })).not.toBeInTheDocument();
    pick('^Plan where these go$');
    expect(JSON.parse(screen.getByLabelText('Chosen plan').textContent!)).toMatchObject({ fromFirstGarden: true, cropIds: ['lettuce'], plantingMonth: 3, hardinessZone: 8 });
  });
  it('lets the child change the month when no plant fits', () => {
    crops.list = [crop('Lettuce', ['Spring'])];
    answer('July');
    expect(screen.getByText('No plants fit all those choices for this month.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Plan where these go/ })).not.toBeInTheDocument();
    pick('^Change month$');
    pick('^April$');
    expect(screen.getByRole('button', { name: '1. Lettuce' })).toBeInTheDocument();
  });
  it('says plants are being found while they load, never an empty garden', () => {
    crops.list = undefined; crops.isFetching = true;
    answer('March');
    expect(screen.getByRole('status')).toHaveTextContent('Finding your plants. Please wait.');
    expect(screen.queryByText('Your Garden!')).not.toBeInTheDocument();
    expect(screen.queryByText(/0 plants|No plants fit/)).not.toBeInTheDocument();
  });
  it('says the plants could not load, and Try again keeps every answer', () => {
    crops.list = undefined;
    crops.refetch.mockImplementation(() => { crops.list = [crop('Lettuce', ['Spring'])]; });
    answer('March');
    expect(screen.getByRole('alert')).toHaveTextContent('We could not load the plants. Check your internet.');
    expect(screen.queryByText(/No plants fit/)).not.toBeInTheDocument();
    pick('^Try again$');
    expect(crops.refetch).toHaveBeenCalledTimes(1);
    view.rerender(app('first'));
    expect(screen.getByRole('button', { name: '1. Lettuce' })).toBeInTheDocument();
    expect(screen.getByText('Planting in March')).toBeInTheDocument();
    expect(screen.getByText(/Garden box · Lots of sun · 1 plant/)).toBeInTheDocument();
  });
});
