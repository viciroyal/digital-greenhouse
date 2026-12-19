import type { MasterCrop } from '@/hooks/useMasterCrops';
import { isExplicitCompanion } from '@/lib/companionScoring';

export function harvestDuration(days: number | null | undefined): string {
  if (!days || days < 0) return 'Not listed. Check the seed packet with a grown-up.';
  if (days >= 365) {
    const years = Math.round(days / 365);
    return `About ${years} ${years === 1 ? 'year' : 'years'} (${days} days)`;
  }
  if (days >= 60) {
    const months = Math.round(days / 30);
    return `About ${months} months (${days} days)`;
  }
  return `About ${days} days`;
}

export function howToStart(method: string | null | undefined): string {
  if (method === 'direct_sow') return 'Put seeds in the soil outside.';
  if (method === 'transplant') return 'Start indoors, then move the small plants outside with a grown-up.';
  if (method === 'both') return 'You may start indoors or put seeds outside. Check the seed packet with a grown-up.';
  return 'Not listed. Check the seed packet with a grown-up.';
}

export function neighborNote(crop: MasterCrop, others: MasterCrop[]): string {
  const neighbor = others.find(other => other.id !== crop.id && isExplicitCompanion(crop, other));
  return neighbor ? `Our garden notes list this as a neighbor for ${neighbor.common_name || neighbor.name}.`
    : 'We do not have a neighbor note for this pair yet.';
}

export function plainGrowthHabit(habit: string): string {
  const words: Record<string, string> = {
    shrub: 'Small woody bush', vine: 'Climbing or trailing plant', herb: 'Small leafy plant',
    'ground cover': 'Grows low over the soil', underground: 'Grows under the soil',
    bulb: 'Grows from a bulb', root: 'Root plant', tuber: 'Thick stem under the soil',
    rhizome: 'Spreading stem under the soil', aquatic: 'Grows in water',
    epiphyte: 'Grows on another plant', fungus: 'Fungus — grown-up help needed',
    herbaceous: 'Soft-stemmed plant', canopy: 'Tall tree', understory: 'Under taller trees',
  };
  return words[habit.toLowerCase().trim()] || habit;
}
