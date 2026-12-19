/** The five parts of the garden plan page, in reading order. */
export const PLAN_SECTIONS = [
  ['plan-plants', 'My plants'],
  ['plan-before', 'Before planting'],
  ['plan-tools', 'Garden tools'],
  ['plan-next', 'What to do next'],
  ['plan-grownups', 'For grown-ups'],
] as const;

/** Scroll a plan section to the top, after the page has finished updating. */
export const jumpTo = (id: string, smooth = false) => {
  requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  });
};
