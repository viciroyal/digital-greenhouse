import { z } from 'zod';
import { emptyBed, type BedSettings } from './bedEstimate';

const numberText = z.string().max(40).refine(v => v === '' || (/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v) && Number.isFinite(Number(v)) && Number(v) > 0));
const mark = z.tuple([z.number().int().min(1).max(100000), z.number().int().min(1).max(100000)]);
const bedSchema = z.object({ width: numberText, length: numberText, custom: z.boolean(), choices: z.record(z.string().uuid(), z.object({ included: z.boolean(), start: z.enum(['', 'seeds', 'starts']), spacing: numberText })) });
const slotsSchema = z.array(z.string().uuid().nullable()).max(13);
const marksSchema = z.record(z.string().uuid(), z.array(mark).max(1500));
const roundedCoordinate = (limit: number) => z.number().min(-limit).max(limit).refine(v => Math.round(v * 100) / 100 === v);
const placeMeta = { id: z.string().regex(/^[a-z0-9]{1,12}$/), kind: z.enum(['bed', 'pot']), name: z.string().min(1).max(40), reason: z.string().max(300) };
export const savedBedPlanSchema = z.object({
  bed: bedSchema,
  environment: z.enum(['pot', 'raised-bed', 'farm', 'high-tunnel', 'food-forest']),
  zoneHz: z.array(z.number().int().refine(hz => [396,417,528,639,741,852,963].includes(hz))).min(1).max(7),
  proMode: z.boolean(), hardinessZone: z.number().min(1).max(14).nullable(),
  hardinessSubZone: z.string().max(10).nullable(), selectedState: z.string().max(100).nullable(),
  // The month the family chose to plant, 1 = January. Older saved gardens have none.
  plantingMonth: z.number().int().min(1).max(12).optional(),
  // The rounded weather area a family allowed. Exact positions are refused.
  weatherLocation: z.object({ lat: roundedCoordinate(90), lon: roundedCoordinate(180) }).optional(),
  slots: slotsSchema,
  marks: marksSchema.optional(),
  // Garden places: the plan's own bed is the first place; more beds or pots are listed here.
  firstPlace: z.object(placeMeta).optional(),
  extraPlaces: z.array(z.object({ ...placeMeta, bed: bedSchema, slots: slotsSchema, marks: marksSchema.optional() })).max(7).optional(),
}).refine(plan => {
  const ids = [plan.firstPlace?.id ?? 'main', ...(plan.extraPlaces ?? []).map(place => place.id)];
  const all = [plan, ...(plan.extraPlaces ?? [])];
  return new Set(ids).size === ids.length && (!plan.extraPlaces?.length || !!plan.firstPlace)
    && all.reduce((sum, place) => sum + Object.values(place.marks ?? {}).reduce((n, list) => n + list.length, 0), 0) <= 1500;
});
export type SavedBedPlan = z.infer<typeof savedBedPlanSchema>;
export function readSavedBedPlan(value: unknown): SavedBedPlan | null {
  const result = savedBedPlanSchema.safeParse(value);
  return result.success ? result.data : null;
}
export function bedFromSaved(plan: SavedBedPlan): BedSettings {
  return { ...emptyBed(), ...plan.bed } as BedSettings;
}
export interface SavedPlace { id: string; kind: 'bed' | 'pot'; name: string; reason: string; bed: SavedBedPlan['bed']; slots: (string | null)[]; marks: Record<string, [number, number][]>; proMode: boolean }
/** Every bed or pot in a saved plan. A plan saved before garden places is read as one place. */
export function planPlaces(plan: SavedBedPlan): SavedPlace[] {
  const kind = plan.environment === 'pot' ? 'pot' : 'bed';
  const first = plan.firstPlace ?? { id: 'main', kind, name: kind === 'pot' ? 'Pot 1' : 'Bed 1', reason: '' } as const;
  return [
    { ...first, bed: plan.bed, slots: plan.slots, marks: (plan.marks ?? {}) as SavedPlace['marks'], proMode: plan.proMode },
    ...(plan.extraPlaces ?? []).map(place => ({ ...place, marks: (place.marks ?? {}) as SavedPlace['marks'], proMode: true })),
  ] as SavedPlace[];
}
