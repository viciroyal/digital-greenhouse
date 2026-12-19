import { estimateBed, positiveNumber, type BedPlant, type BedSettings } from './bedEstimate';

export interface BedSpotSelection { plantId: string; row: number; column: number }
/** Marked planting spots per plant id, each as [row, column] in that plant's strip. */
export type BedMarks = Record<string, [number, number][]>;
export const MAX_BED_MARKS = 1500;
type BedStrip = ReturnType<typeof buildBedDiagram>['strips'][number];

export const countMarks = (marks: BedMarks) => Object.values(marks).reduce((sum, list) => sum + list.length, 0);
export const isMarked = (marks: BedMarks, plantId: string, row: number, column: number) =>
  !!marks[plantId]?.some(([r, c]) => r === row && c === column);

/** Adds or removes one mark; refuses to grow past the saving limit. */
export function toggleMark(marks: BedMarks, plantId: string, row: number, column: number): BedMarks {
  const list = marks[plantId] ?? [];
  if (isMarked(marks, plantId, row, column)) return { ...marks, [plantId]: list.filter(([r, c]) => r !== row || c !== column) };
  if (countMarks(marks) >= MAX_BED_MARKS) return marks;
  return { ...marks, [plantId]: [...list, [row, column]] };
}

export function canMarkWholeStrip(marks: BedMarks, strip: BedStrip) {
  return !!strip.spots && countMarks(marks) - (marks[strip.plant.id]?.length ?? 0) + strip.spots <= MAX_BED_MARKS;
}

export function markWholeStrip(marks: BedMarks, strip: BedStrip): BedMarks {
  if (!canMarkWholeStrip(marks, strip)) return marks;
  const all: [number, number][] = [];
  for (let row = 1; row <= strip.rows; row++) for (let column = 1; column <= strip.columns; column++) all.push([row, column]);
  return { ...marks, [strip.plant.id]: all };
}

/** Keeps only marks that are real spots in these strips, without repeats, in one stable order. */
export function cleanMarks(marks: BedMarks, strips: BedStrip[]): BedMarks {
  const clean: BedMarks = {};
  for (const strip of [...strips].sort((a, b) => a.plant.id.localeCompare(b.plant.id))) {
    const seen = new Set<string>();
    const list = (marks[strip.plant.id] ?? []).filter(([row, column]) => {
      const key = `${row}-${column}`;
      if (seen.has(key) || !measuredSpot(strip, row, column)) return false;
      seen.add(key); return true;
    }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (list.length) clean[strip.plant.id] = list;
  }
  return clean;
}

/** The marked spots of each strip with their real distances (inches) from the bed's left and top edges. */
export function buildGardenLayout(strips: BedStrip[], marks: BedMarks) {
  const clean = cleanMarks(marks, strips);
  const groups = strips.map(strip => ({ strip, spots: (clean[strip.plant.id] ?? []).map(([row, column]) => ({ row, column, ...measuredSpot(strip, row, column)! })) }));
  return { groups, total: countMarks(clean), marks: clean };
}

/** Tape-measure labels rounded to the nearest eighth inch, carrying into feet. */
export function feetAndInches(inches: number) {
  const eighths = Math.round(inches * 8);
  const feet = Math.floor(eighths / 96);
  const remainder = eighths % 96;
  const whole = Math.floor(remainder / 8);
  const fraction = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'][remainder % 8];
  return `${feet} ft ${whole}${fraction} in`;
}

/** Bounded ruler labels; the final tick always shows the real bed edge. */
export function bedRulerTicks(size: number) {
  if (!Number.isFinite(size) || size <= 0) return [];
  const step = Math.max(12, Math.ceil(size / 120) * 12);
  const ticks = Array.from({ length: Math.ceil(size / step) }, (_, i) => i * step);
  return [...ticks, size];
}

export function measuredSpot(strip: BedStrip, row: number, column: number) {
  if (!strip.spots || !strip.spacing || !Number.isInteger(row) || !Number.isInteger(column)
    || row < 1 || row > strip.rows || column < 1 || column > strip.columns) return null;
  return { x: strip.firstX + (column - 1) * strip.spacing, y: strip.firstY + (row - 1) * strip.spacing };
}

/** All coordinates are inches, using the same equal-strip rule as the calculator. */
export function buildBedDiagram(settings: BedSettings, plants: BedPlant[]) {
  const estimate = estimateBed(settings, plants);
  const width = (positiveNumber(settings.width) ?? 0) * 12;
  const length = (positiveNumber(settings.length) ?? 0) * 12;
  const strips = estimate.rows.map((row, index) => {
    const stripWidth = width / estimate.rows.length;
    const columns = row.spots !== null && row.spacing ? Math.floor(stripWidth / row.spacing) : 0;
    const rows = row.spots !== null && row.spacing ? Math.floor(length / row.spacing) : 0;
    const spacing = row.spacing ?? 0;
    return { ...row, index, x: index * stripWidth, width: stripWidth, columns, rows,
      firstX: index * stripWidth + (stripWidth - columns * spacing) / 2 + spacing / 2,
      firstY: (length - rows * spacing) / 2 + spacing / 2 };
  });
  return { width, length, strips, estimate };
}