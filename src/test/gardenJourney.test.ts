import { describe, it, expect } from 'vitest';
import { nextGardenAction, mainStepAction, finishedSteps, JOURNEY_STEPS, gardenShortcuts, type JourneyState } from '@/lib/gardenJourney';

const all: JourneyState = { bedSized: true, signedIn: true, saved: true, jobsDone: 5, jobsTotal: 5, marked: 4, planted: 4 };

describe('garden journey next action', () => {
  it('has four steps in order', () => {
    expect(JOURNEY_STEPS.map(step => step.label)).toEqual(['Plan', 'Get ready', 'Plant', 'Care']);
  });
  it.each([
    ['plan', 'bed'], ['ready', 'jobs'], ['plant', 'details'], ['care', 'weekly'],
  ] as const)('opens the main task for %s', (step, action) => {
    expect(mainStepAction(step)).toBe(action);
  });
  it('asks for a bed size first', () => {
    expect(nextGardenAction({ ...all, bedSized: false, saved: false, jobsDone: 0 })).toMatchObject({ step: 'plan', text: 'Choose your bed size.', action: 'bed' });
  });
  it('lets signed-out gardeners save on their device without a sign-in step', () => {
    expect(nextGardenAction({ ...all, signedIn: false, saved: false })).toMatchObject({ step: 'plan', text: 'Save your bed settings.', action: 'save' });
    expect(nextGardenAction({ ...all, signedIn: false })).toMatchObject({ step: 'care', action: 'weekly' });
    expect(finishedSteps({ ...all, signedIn: false })).toEqual(['plan', 'ready', 'plant']);
  });
  it('asks to save when there are changes', () => {
    expect(nextGardenAction({ ...all, saved: false })).toMatchObject({ step: 'plan', text: 'Save your bed settings.', action: 'save' });
  });
  it('asks for the before-planting jobs until all are ticked', () => {
    expect(nextGardenAction({ ...all, jobsDone: 4, planted: 0 })).toMatchObject({ step: 'ready', text: 'Do your before-planting jobs.', action: 'jobs' });
  });
  it('skips the unsaved job ticks once a spot has been planted', () => {
    expect(nextGardenAction({ ...all, jobsDone: 0, planted: 1 })).toMatchObject({ step: 'plant', action: 'planted' });
    expect(finishedSteps({ ...all, jobsDone: 0 })).toEqual(['plan', 'ready', 'plant']);
  });
  it('asks to mark spots when none are marked', () => {
    expect(nextGardenAction({ ...all, marked: 0, planted: 0 })).toMatchObject({ step: 'plant', text: 'Mark where your plants go.', action: 'details' });
  });
  it('asks to tick planted spots until every marked spot is planted', () => {
    expect(nextGardenAction({ ...all, planted: 3 })).toMatchObject({ step: 'plant', text: 'Tick the spots you have planted.', action: 'planted' });
  });
  it('moves to care when everything is planted', () => {
    expect(nextGardenAction(all)).toMatchObject({ step: 'care', text: 'See this week’s jobs.', action: 'weekly' });
  });
  it('ticks only finished steps and never Care', () => {
    expect(finishedSteps(all)).toEqual(['plan', 'ready', 'plant']);
    expect(finishedSteps({ ...all, saved: false, marked: 0, planted: 0 })).toEqual(['ready']);
  });
});

describe('compact garden shortcuts', () => {
  it('shows at most two shortcuts, prioritizing the selected step tasks', () => {
    expect(gardenShortcuts([{ label: 'Mark plant spots' }, { label: 'My garden layout' }, { label: 'Planted plants' }], [{ label: 'Tree help' }])).toEqual([{ label: 'Mark plant spots' }, { label: 'My garden layout' }]);
  });
  it('never repeats a destination and fills spare room with relevant help', () => {
    expect(gardenShortcuts([{ label: 'Before I plant' }], [{ label: 'Before I plant' }, { label: 'Get the soil ready' }, { label: 'When to plant' }])).toEqual([{ label: 'Before I plant' }, { label: 'Get the soil ready' }]);
  });
});
