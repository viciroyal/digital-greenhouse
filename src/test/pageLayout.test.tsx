import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import SeedGrowthIndicator from '@/components/SeedGrowthIndicator';
import { PLAN_SECTIONS } from '@/components/crop-oracle/planSections';
import { getDiscoveries } from '@/lib/discoveryEvents';
import { hasSharedTopRow, showsFloatingExtras, showsLogos } from '@/lib/floatingExtras';

afterEach(cleanup);
beforeEach(() => localStorage.clear());

describe('Calm screens', () => {
  it('float the music player, growth seed and hints on no page', () => {
    for (const page of ['/', '/stage', '/studio-intake', '/crop-oracle', '/ten-by-ten', '/weekly-tasks', '/user-guide', '/profile']) {
      expect(showsFloatingExtras(page)).toBe(false);
    }
  });
  it('keep the still logos on Home and the music page, hidden while a pop-up is open', () => {
    expect(showsLogos('/')).toBe(true);
    expect(showsLogos('/stage')).toBe(true);
    expect(showsLogos('/stage', '?task=music')).toBe(false);
    expect(showsLogos('/crop-oracle')).toBe(false);
  });
  it.each(['/', '/studio-intake'])('keep counting %s as discovered while drawing nothing', page => {
    const { container } = render(
      <MemoryRouter initialEntries={[page]}><SeedGrowthIndicator /></MemoryRouter>,
    );
    expect(container).toBeEmptyDOMElement();
    expect(getDiscoveries()).toContain(page);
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
