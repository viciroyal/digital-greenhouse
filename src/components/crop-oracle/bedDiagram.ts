import { estimateBed, positiveNumber, type BedPlant, type BedSettings } from './bedEstimate';

export interface BedSpotSelection { plantId: string; row: number; column: number }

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

export function measuredSpot(strip: ReturnType<typeof buildBedDiagram>['strips'][number], row: number, column: number) {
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