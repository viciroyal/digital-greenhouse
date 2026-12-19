/** Shared saved-geometry identities: moving a spot must not move its gardening journal. */
export interface SpotPlan {
  bed: { width: string; length: string; choices: Record<string, { included: boolean; spacing: string }> };
  slots: (string | null)[]; proMode: boolean; marks?: Record<string, number[][]>;
  /** Set for every garden place except the first saved bed, whose keys keep their original form. */
  keyPrefix?: string;
}
export interface PlacesPlan extends SpotPlan {
  firstPlace?: { id: string };
  extraPlaces?: { id: string; bed: SpotPlan['bed']; slots: (string | null)[]; marks?: Record<string, number[][]> }[];
}
export const placeKeyPrefix = (id: string) => id === 'main' ? '' : `place:${id}:`;
/** Every saved marked spot across all garden places. */
export function allSavedSpots(plan: PlacesPlan) {
  return [
    ...savedPlantingSpots({ ...plan, keyPrefix: placeKeyPrefix(plan.firstPlace?.id ?? 'main') }),
    ...(plan.extraPlaces ?? []).flatMap(place => savedPlantingSpots({ bed: place.bed, slots: place.slots, marks: place.marks, proMode: true, keyPrefix: placeKeyPrefix(place.id) })),
  ];
}
export function savedPlantingSpots(plan: SpotPlan) {
  const width = Number(plan.bed.width) * 12, length = Number(plan.bed.length) * 12;
  if (!(width > 0 && length > 0 && Number.isFinite(width + length))) return [];
  const ids = [...new Set((plan.proMode ? plan.slots : plan.slots.slice(0, 3)).filter((id): id is string => !!id))]
    .filter(id => plan.bed.choices[id]?.included !== false);
  const stripWidth = width / ids.length;
  const size = (n: number) => String(Math.round(n * 1e6) / 1e6);
  return ids.flatMap((plantId, index) => {
    const spacing = Number(plan.bed.choices[plantId]?.spacing);
    if (!(spacing > 0 && Number.isFinite(spacing))) return [];
    const columns = Math.floor(stripWidth / spacing), rows = Math.floor(length / spacing);
    const seen = new Set<string>();
    return (plan.marks?.[plantId] ?? []).flatMap(([row, column]) => {
      if (!Number.isInteger(row) || !Number.isInteger(column) || row < 1 || row > rows || column < 1 || column > columns) return [];
      const x = index * stripWidth + (stripWidth - columns * spacing) / 2 + spacing / 2 + (column - 1) * spacing;
      const y = (length - rows * spacing) / 2 + spacing / 2 + (row - 1) * spacing;
      const key = (plan.keyPrefix ?? '') + [plantId, row, column, size(width), size(length), size(x), size(y)].join(':');
      if (seen.has(key)) return []; seen.add(key);
      return [{ key, plantId, row, column, x, y, strip: index + 1 }];
    }).sort((a,b) => a.row - b.row || a.column - b.column);
  });
}
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export function spotPhotoPrefix(owner: string, spotKey: string) {
  return `${encodeURIComponent(owner)}/${encodeURIComponent(spotKey)}/`;
}
export function isOwnSpotPhoto(path: string, owner: string, spotKey: string) {
  const prefix = spotPhotoPrefix(owner, spotKey);
  return path.startsWith(prefix) && /^[a-f0-9-]+\.(jpg|png|webp)$/.test(path.slice(prefix.length));
}
