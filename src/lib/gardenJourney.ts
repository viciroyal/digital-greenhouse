/** The one garden journey: Plan → Get ready → Plant → Care. Pure rules, shared by every page that shows the next action. */
export type JourneyStepId = 'plan' | 'ready' | 'plant' | 'care';
export type JourneyAction = 'plants' | 'bed' | 'jobs' | 'details' | 'layout' | 'planted' | 'save' | 'signin' | 'weekly' | 'print';
export type JourneyTool = 'pairing' | 'scent' | 'soil' | 'calendar' | 'propagation' | 'suppliers' | 'hole';

export interface JourneyStep {
  id: JourneyStepId;
  label: string;
  actions: { action: JourneyAction; label: string }[];
  tools: JourneyTool[];
}

export const JOURNEY_STEPS: JourneyStep[] = [
  { id: 'plan', label: 'Plan', actions: [{ action: 'plants', label: 'My plants' }, { action: 'bed', label: 'Bed size' }], tools: ['pairing', 'scent'] },
  { id: 'ready', label: 'Get ready', actions: [{ action: 'jobs', label: 'Before I plant' }], tools: ['soil', 'calendar', 'propagation', 'suppliers'] },
  { id: 'plant', label: 'Plant', actions: [{ action: 'details', label: 'Mark plant spots' }, { action: 'layout', label: 'My garden layout' }, { action: 'planted', label: 'Planted plants' }], tools: ['hole'] },
  { id: 'care', label: 'Care', actions: [{ action: 'weekly', label: 'This week’s jobs' }, { action: 'planted', label: 'Planted plants' }, { action: 'print', label: 'Print my plan' }], tools: [] },
];

export interface JourneyState {
  bedSized: boolean;
  signedIn: boolean;
  /** True when the garden on screen matches the saved garden. */
  saved: boolean;
  jobsDone: number;
  jobsTotal: number;
  /** Saved marked spots, and how many of those are ticked as planted. */
  marked: number;
  planted: number;
}

export interface NextAction { step: JourneyStepId; text: string; button: string; action: JourneyAction }

/** Tapping a journey step opens its main task immediately. */
export function mainStepAction(step: JourneyStepId): JourneyAction {
  return { plan: 'bed', ready: 'jobs', plant: 'details', care: 'weekly' }[step] as JourneyAction;
}

/** The first thing not done yet is the next action. */
export function nextGardenAction(s: JourneyState): NextAction {
  if (!s.bedSized) return { step: 'plan', text: 'Choose your bed size.', button: 'Choose bed size', action: 'bed' };
  if (!s.saved) return { step: 'plan', text: 'Save your bed settings.', button: 'Save bed settings', action: 'save' };
  // A garden already being planted does not force the family back to preparation.
  if (s.jobsDone < s.jobsTotal && s.planted < 1) return { step: 'ready', text: 'Do your before-planting jobs.', button: 'Open my jobs', action: 'jobs' };
  if (s.marked < 1) return { step: 'plant', text: 'Mark where your plants go.', button: 'Mark plant spots', action: 'details' };
  if (s.planted < s.marked) return { step: 'plant', text: 'Tick the spots you have planted.', button: 'Open planted plants', action: 'planted' };
  return { step: 'care', text: 'See this week’s jobs.', button: 'This week’s jobs', action: 'weekly' };
}

/** Steps that get a tick. Care is ongoing, so it never gets one. */
export function finishedSteps(s: JourneyState): JourneyStepId[] {
  const done: JourneyStepId[] = [];
  if (s.bedSized && s.saved) done.push('plan');
  if ((s.jobsTotal > 0 && s.jobsDone >= s.jobsTotal) || s.planted > 0) done.push('ready');
  if (s.marked > 0 && s.planted >= s.marked) done.push('plant');
  return done;
}

export const isJourneyStep = (value: string | null): value is JourneyStepId =>
  JOURNEY_STEPS.some(step => step.id === value);

/** Keep just two distinct shortcuts; all other tasks remain in More tools. */
export function gardenShortcuts<T extends { label: string }>(actions: T[], helpers: T[]): T[] {
  const seen = new Set<string>();
  return [...actions, ...helpers].filter(item => {
    if (seen.has(item.label)) return false;
    seen.add(item.label); return true;
  }).slice(0, 2);
}
