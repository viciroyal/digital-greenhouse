import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import SeedGrowthIndicator from '@/components/SeedGrowthIndicator';
import { PLAN_SECTIONS } from '@/components/crop-oracle/planSections';
import { getDiscoveries } from '@/lib/discoveryEvents';
import { hasSharedTopRow, showsFloatingExtras } from '@/lib/floatingExtras';

afterEach(cleanup);
beforeEach(() => localStorage.clear());

describe('Floating extras', () => {
  it('show on Home and the music page only', () => {
    expect(showsFloatingExtras('/')).toBe(true);
    expect(showsFloatingExtras('/stage')).toBe(true);
    for (const page of ['/studio-intake', '/crop-oracle', '/ten-by-ten', '/user-guide', '/profile']) {
      expect(showsFloatingExtras(page)).toBe(false);
    }
  });
  it('hide floating extras while a scene task is open', () => {
    expect(showsFloatingExtras('/stage', '?task=music')).toBe(false);
    expect(showsFloatingExtras('/', '?task=plant')).toBe(false);
    expect(showsFloatingExtras('/stage', '?other=choice')).toBe(true);
  });

  it('keep counting a planning page as discovered while the growth seed is hidden', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/studio-intake']}><SeedGrowthIndicator /></MemoryRouter>,
    );
    expect(container).toBeEmptyDOMElement();
    expect(getDiscoveries()).toContain('/studio-intake');
  });

  it('show the growth seed on Home', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}><SeedGrowthIndicator /></MemoryRouter>,
    );
    expect(container).not.toBeEmptyDOMElement();
  });
});

describe('Shared page layout', () => {
  it('gives every main page the shared top row', () => {
    for (const page of ['/', '/studio-intake', '/crop-oracle', '/ten-by-ten', '/user-guide', '/profile']) {
      expect(hasSharedTopRow(page)).toBe(true);
    }
    expect(hasSharedTopRow('/stage')).toBe(true);
    for (const path of ['/crop-library', '/auth', '/dev-guide', '/testing-docs', '/unknown']) expect(hasSharedTopRow(path)).toBe(true);
  });

  it('orders the garden plan into its five sections', () => {
    expect(PLAN_SECTIONS.map(([, label]) => label)).toEqual([
      'My plants', 'Before planting', 'Garden tools', 'What to do next', 'For grown-ups',
    ]);
  });
});
