import { estimateBed, positiveNumber, type BedPlant, type BedSettings } from './bedEstimate';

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