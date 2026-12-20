/** The one garden journey: Plan → Get ready → Plant → Care. Pure rules, shared by every page that shows the next action. */
export type JourneyStepId = 'plan' | 'ready' | 'plant' | 'care';
export type JourneyAction = 'plants' | 'bed' | 'jobs' | 'details' | 'layout' | 'planted' | 'save' | 'signin' | 'weekly' | 'print';
export type JourneyTool = 'pairing' | 'scent' | 'soil' | 'calendar' | 'propagation' | 'suppliers' | 'hole';

export interface JourneyStep {
  id: JourneyStepId;
  label: string;
  actions: { action: JourneyAction; label: string }[];
  tools: JourneyTool[];
  /** One real garden job away from the screen. */
  job: { text: string; bring: string; feel?: string; grownUp?: boolean; back: string };
}

export const JOURNEY_STEPS: JourneyStep[] = [
  { id: 'plan', label: 'Plan', actions: [{ action: 'plants', label: 'My plants' }, { action: 'bed', label: 'Bed size' }], tools: ['pairing', 'scent'],
    job: { text: 'Measure your garden space.', bring: 'A tape measure, paper and a pencil.', grownUp: true, back: 'Come back and choose your bed size.' } },
  { id: 'ready', label: 'Get ready', actions: [{ action: 'jobs', label: 'Before I plant' }], tools: ['soil', 'calendar', 'propagation', 'suppliers'],
    job: { text: 'Pull the weeds out of your garden space.', bring: 'Gloves and a bucket.', feel: 'Soil can feel wet and crumbly. Gloves are okay.', grownUp: true, back: 'Come back and tick the job.' } },
  { id: 'plant', label: 'Plant', actions: [{ action: 'details', label: 'Mark plant spots' }, { action: 'layout', label: 'My garden layout' }, { action: 'planted', label: 'Planted plants' }], tools: ['hole'],
    job: { text: 'Put one seed or small plant in one marked spot.', bring: 'Your seeds or plants, a small trowel and water.', feel: 'Soil can feel wet and crumbly. Gloves are okay.', grownUp: true, back: 'Come back and tick the spot.' } },
  { id: 'care', label: 'Care', actions: [{ action: 'weekly', label: 'This week’s jobs' }, { action: 'planted', label: 'Planted plants' }, { action: 'print', label: 'Print my plan' }], tools: [],
    job: { text: 'Touch the soil near one plant. If it feels dry, water it.', bring: 'A watering can with water.', feel: 'Soil can feel cold or wet. You can wash your hands after.', back: 'Come back and read the next job.' } },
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

/** `text` is the First box; `then` is the Then box, and `thenPicture` names its picture. */
export interface NextAction { step: JourneyStepId; text: string; button: string; action: JourneyAction; then: string; thenPicture: JourneyAction | 'outside' }

/** Tapping a journey step opens its main task immediately. */
export function mainStepAction(step: JourneyStepId): JourneyAction {
  return { plan: 'bed', ready: 'jobs', plant: 'details', care: 'weekly' }[step] as JourneyAction;
}

/** The first thing not done yet is the next action. */
export function nextGardenAction(s: JourneyState): NextAction {
  if (!s.bedSized) return { step: 'plan', text: 'Choose your bed size.', button: 'Choose bed size', action: 'bed', then: 'Save your bed settings.', thenPicture: 'save' };
  if (!s.saved) return { step: 'plan', text: 'Save your bed settings.', button: 'Save bed settings', action: 'save', then: 'Do your before-planting jobs.', thenPicture: 'jobs' };
  // A garden already being planted does not force the family back to preparation.
  if (s.jobsDone < s.jobsTotal && s.planted < 1) return { step: 'ready', text: 'Do your before-planting jobs.', button: 'Open my jobs', action: 'jobs', then: 'Mark where your plants go.', thenPicture: 'details' };
  if (s.marked < 1) return { step: 'plant', text: 'Mark where your plants go.', button: 'Mark plant spots', action: 'details', then: 'Plant one spot outside.', thenPicture: 'outside' };
  if (s.planted < s.marked) return { step: 'plant', text: 'Tick the spots you have planted.', button: 'Open planted plants', action: 'planted', then: 'See this week’s jobs.', thenPicture: 'weekly' };
  return { step: 'care', text: 'See this week’s jobs.', button: 'This week’s jobs', action: 'weekly', then: 'Do one job outside.', thenPicture: 'outside' };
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

/** First / Then for each garden pop-up, so every pop-up opens the same way. */
export const TASK_GUIDES: Record<string, { first: string; then: string }> = {
  plants: { first: 'Look at your plants.', then: 'Change one plant if you want to.' },
  places: { first: 'Look at each bed or pot.', then: 'Move one plant if you want to.' },
  bed: { first: 'Choose your bed size.', then: 'Press Save bed settings.' },
  jobs: { first: 'Do one job outside.', then: 'Come back and tick it.' },
  details: { first: 'Tap one spot in the bed.', then: 'Press Save bed settings.' },
  layout: { first: 'Read where each plant goes.', then: 'Take this plan outside.' },
  planted: { first: 'Plant one spot outside.', then: 'Come back and tick the spot.' },
  tools: { first: 'Choose one tool.', then: 'Read its steps.' },
  more: { first: 'Choose one thing.', then: 'Press Close when you are done.' },
  tool: { first: 'Read the story.', then: 'Do the steps with a grown-up.' },
};
