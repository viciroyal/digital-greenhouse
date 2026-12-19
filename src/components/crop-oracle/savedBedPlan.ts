import { z } from 'zod';
import { emptyBed, type BedSettings } from './bedEstimate';

const numberText = z.string().max(40).refine(v => v === '' || (/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v) && Number.isFinite(Number(v)) && Number(v) > 0));
const mark = z.tuple([z.number().int().min(1).max(100000), z.number().int().min(1).max(100000)]);
export const savedBedPlanSchema = z.object({
  bed: z.object({ width: numberText, length: numberText, custom: z.boolean(), choices: z.record(z.string().uuid(), z.object({ included: z.boolean(), start: z.enum(['', 'seeds', 'starts']), spacing: numberText })) }),
  environment: z.enum(['pot', 'raised-bed', 'farm', 'high-tunnel', 'food-forest']),
  zoneHz: z.array(z.number().int().refine(hz => [396,417,528,639,741,852,963].includes(hz))).min(1).max(7),
  proMode: z.boolean(), hardinessZone: z.number().min(1).max(14).nullable(),
  hardinessSubZone: z.string().max(10).nullable(), selectedState: z.string().max(100).nullable(),
  slots: z.array(z.string().uuid().nullable()).max(13),
  marks: z.record(z.string().uuid(), z.array(mark).max(1500)).optional(),
}).refine(plan => Object.values(plan.marks ?? {}).reduce((sum, list) => sum + list.length, 0) <= 1500);
export type SavedBedPlan = z.infer<typeof savedBedPlanSchema>;
export function readSavedBedPlan(value: unknown): SavedBedPlan | null {
  const result = savedBedPlanSchema.safeParse(value);
  return result.success ? result.data : null;
}
export function bedFromSaved(plan: SavedBedPlan): BedSettings {
  return { ...emptyBed(), ...plan.bed } as BedSettings;
}