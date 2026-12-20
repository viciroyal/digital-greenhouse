import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JOURNEY_STEPS, TASK_GUIDES, nextGardenAction, type JourneyState } from '@/lib/gardenJourney';
import { GARDEN_PICTURES, hasPicture } from '@/components/layout/gardenPictures';
import { GARDEN_TOOL_LESSONS } from '@/components/crop-oracle/GardenToolLesson';
import StoryCard, { firstSentence } from '@/components/crop-oracle/StoryCard';
import { FARMING_METHODS } from '@/data/farmingMethods';
import { collectReadableText, READ_LIMIT } from '@/lib/readAloud';
import TaskDialog from '@/components/layout/TaskDialog';
import { GardenJourneyBar } from '@/components/crop-oracle/GardenJourneyBar';

afterEach(cleanup);
const all: JourneyState = { bedSized: true, signedIn: true, saved: true, jobsDone: 5, jobsTotal: 5, marked: 4, planted: 4 };

describe('First, then', () => {
  it.each([
    [{ bedSized: false, saved: false }, 'Choose your bed size.', 'Save your bed settings.'],
    [{ saved: false }, 'Save your bed settings.', 'Do your before-planting jobs.'],
    [{ jobsDone: 0, planted: 0 }, 'Do your before-planting jobs.', 'Mark where your plants go.'],
    [{ marked: 0, planted: 0 }, 'Mark where your plants go.', 'Plant one spot outside.'],
    [{ planted: 3 }, 'Tick the spots you have planted.', 'See this week’s jobs.'],
    [{}, 'See this week’s jobs.', 'Do one job outside.'],
  ] as const)('names what comes first and what comes then for %o', (change, first, then) => {
    const next = nextGardenAction({ ...all, ...change });
    expect([next.text, next.then]).toEqual([first, then]);
    expect(hasPicture(next.action) && hasPicture(next.thenPicture)).toBe(true);
  });
  it('gives every garden pop-up its own First and Then', () => {
    for (const task of ['plants', 'places', 'bed', 'jobs', 'details', 'layout', 'planted', 'tools', 'more', 'tool']) {
      expect(TASK_GUIDES[task].first).toBeTruthy();
      expect(TASK_GUIDES[task].then).toBeTruthy();
    }
  });
});

describe('Pictures with words', () => {
  it('gives every step, action and tool a picture', () => {
    for (const step of JOURNEY_STEPS) {
      expect(GARDEN_PICTURES[step.id]).toBeDefined();
      for (const item of step.actions) expect(hasPicture(item.action)).toBe(true);
      for (const tool of step.tools) expect(hasPicture(tool)).toBe(true);
    }
  });
  it('names the step in use with the word Now', () => {
    render(<GardenJourneyBar selected="ready" done={['plan']} onSelect={() => {}} />);
    expect(screen.getByRole('button', { name: 'Get ready Now' })).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button', { name: 'Plan (done)' })).not.toHaveAttribute('aria-current');
  });
});

describe('Hands in the soil', () => {
  it('gives every step one real garden job and a way back', () => {
    for (const step of JOURNEY_STEPS) {
      expect(step.job.text).toBeTruthy();
      expect(step.job.bring).toBeTruthy();
      expect(step.job.back).toMatch(/^Come back and /);
    }
  });
});

describe('Stories and cultures first', () => {
  it('gives every tool a story from the sourced farming methods', () => {
    for (const lesson of Object.values(GARDEN_TOOL_LESSONS)) {
      expect(FARMING_METHODS.some(method => method.id === lesson.story)).toBe(true);
    }
  });
  it('shows the name, where it comes from, one sentence and the source', () => {
    render(<StoryCard id="jadam" />);
    expect(screen.getByText('A farming story: JADAM')).toBeInTheDocument();
    expect(screen.getByText('South Korea')).toBeInTheDocument();
    expect(screen.getByText('Youngsang Cho started JADAM in 1991.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read with a grown-up/ })).toHaveAttribute('href', 'https://en.jadam.kr/com/com-1.html');
  });
  it('keeps one whole sentence', () => {
    expect(firstSentence('Corn grows tall. Beans climb.')).toBe('Corn grows tall.');
  });
});

describe('The same pop-up order', () => {
  it('shows story, First / Then, the job, then What happens next', () => {
    render(<TaskDialog open title="Get the soil ready" onClose={() => {}} story={<p>Story words</p>} first="Read the story." then="Do the steps."><p>Job words</p></TaskDialog>);
    const order = ['Story words', 'Read the story.', 'Do the steps.', 'Job words', 'Press Close. You go back to the page you were on.'].map(text => screen.getByText(text, { exact: false, ignore: '.sr-only' }));
    for (let i = 1; i < order.length; i++) expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('What happens next:')).toBeInTheDocument();
  });
});

describe('Read it to me', () => {
  const page = (html: string) => { const root = document.createElement('main'); root.innerHTML = html; return root; };
  it('reads the heading first, then the main words in order', () => {
    expect(collectReadableText(page('<h1>My jobs</h1><p>Do one job.</p><ul><li><p>Pull weeds</p></li></ul>'), 'Before I plant'))
      .toEqual(['Before I plant', 'My jobs.', 'Do one job.', 'Pull weeds.']);
  });
  it('skips menus, hidden parts, closed details and other pop-ups', () => {
    const lines = collectReadableText(page('<nav><p>Home</p></nav><p hidden>Hidden</p><div hidden><p>Also hidden</p></div><details><summary>More</summary><p>Closed words</p></details><div role="dialog"><p>Other</p></div><p>Seen</p>'));
    expect(lines).toEqual(['More.', 'Seen.']);
  });
  it('reads a pop-up’s own words', () => {
    const dialog = document.createElement('div'); dialog.setAttribute('role', 'dialog');
    dialog.innerHTML = '<div id="body"><p>Do one job outside.</p></div>';
    expect(collectReadableText(dialog.querySelector('#body'), 'Before I plant')).toEqual(['Before I plant', 'Do one job outside.']);
  });
  it('stops before the reading gets too long', () => {
    const lines = collectReadableText(page(Array.from({ length: 40 }, (_, i) => `<p>${'word '.repeat(20)}${i}</p>`).join('')));
    expect(lines.join('').length).toBeLessThanOrEqual(READ_LIMIT + lines.length);
    expect(lines.length).toBeLessThan(40);
  });
});

import GardenToolLesson from '@/components/crop-oracle/GardenToolLesson';
import ProSuppliersPanel from '@/components/crop-oracle/ProSuppliersPanel';
import ModalReference from '@/components/crop-oracle/ModalReference';
import FoodForestHoleProtocol from '@/components/crop-oracle/FoodForestHoleProtocol';
import PropagationPanel from '@/components/crop-oracle/PropagationPanel';
import { renderGarden, resetGardenDevice } from './gardenTestProviders';

vi.mock('@clerk/clerk-react', () => ({ useAuth: () => ({ userId: null, isLoaded: true }), useUser: () => ({ user: null }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: {
  getSession: async () => ({ data: { session: null } }),
  onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
} } }));
import { fireEvent, within } from '@testing-library/react';

const TOOL_IDS = Object.keys(GARDEN_TOOL_LESSONS) as (keyof typeof GARDEN_TOOL_LESSONS)[];
const GROWN_UP_WORDS = /\b(BACKFILL|HOLE WIDTH|IPM|OMRI|PRO TIP|PROTOCOL|SELECT|TIMELINE)\b|amendment|inoculation|rhizosphere|germination-grade/;

describe('Tools read like the farming cards', () => {
  beforeEach(resetGardenDevice);
  it.each(TOOL_IDS)('shows the four parts of %s in the same order', tool => {
    renderGarden(<GardenToolLesson tool={tool} onClose={() => {}}><p>Tool content</p></GardenToolLesson>);
    const lesson = screen.getByRole('region', { name: `${GARDEN_TOOL_LESSONS[tool].title} lesson` });
    const order = ['What this is', 'What to do', 'Go and do it', 'For grown-ups'].map(name => within(lesson).getByRole('region', { name }));
    for (let i = 1; i < order.length; i++) expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it.each(TOOL_IDS)('gives %s short steps, an Ask a grown-up line and a job that comes back', tool => {
    const lesson = GARDEN_TOOL_LESSONS[tool];
    expect(lesson.safety).toMatch(/^Ask a grown-up/);
    expect(lesson.go.back).toMatch(/^Come back and /);
    for (const sentence of [lesson.hint, ...lesson.steps, lesson.go.text].flatMap(text => text.split(/(?<=[.!?])\s+/))) expect(sentence.split(' ').length).toBeLessThanOrEqual(14);
  });
  it.each([
    ['supplies', <ProSuppliersPanel zoneColor="" zoneName="" />],
    ['music', <ModalReference />],
    ['tree', <FoodForestHoleProtocol zoneColor="" />],
    ['seeds', <PropagationPanel zoneColor="" zoneName="" hardinessZone={8} />],
  ])('gives every button in the %s tool a picture and words, with no grown-up labels', (_name, tool) => {
    const { container } = renderGarden(tool);
    for (const button of screen.getAllByRole('button')) {
      if (button.getAttribute('aria-expanded') === 'false') fireEvent.click(button);
    }
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) {
      expect(button.querySelector('svg')).not.toBeNull();
      expect(button.textContent?.trim()).toBeTruthy();
    }
    expect(container.textContent).not.toMatch(GROWN_UP_WORDS);
  });
  it('says Chosen on the chosen kind of supply, not only with colour', () => {
    renderGarden(<ProSuppliersPanel zoneColor="" zoneName="" />);
    fireEvent.click(screen.getByRole('button', { name: 'Soil tests' }));
    const chosen = screen.getByRole('button', { name: 'Soil tests' });
    expect(chosen).toHaveAttribute('aria-pressed', 'true');
    expect(chosen).toHaveTextContent('Chosen');
    expect(screen.getByRole('button', { name: 'Watering tools' })).not.toHaveTextContent('Chosen');
  });
});
