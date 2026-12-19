import type { MasterCrop } from '@/hooks/useMasterCrops';

export function simplePlantName(crop: Pick<MasterCrop, 'common_name' | 'name'>): string {
  const name = crop.common_name?.trim() || crop.name.replace(/_/g, ' ');
  // Keep the exact source name in the grown-up details, including varieties.
  return name.replace(/\s*\([^)]*\)/g, '').replace(/\s+'[^']*'/g, '').trim() || name;
}

export function bugHelperInfo(note: string | null) {
  const text = (note || '').toLowerCase();
  // A role, category or isolated insect name is not evidence of a benefit.
  if (/(attracts?|feeds?)\s+(pollinators|bees|butterflies)|pollinator (magnet|superhighway)/.test(text)) {
    return {
      help: 'Its flowers may bring bees and other helpful insects to your garden.',
      activity: 'Look for insects visiting the flowers. Watch without touching.',
    };
  }
  if (/ground ?cover|living mulch/.test(text)) {
    return {
      help: 'It grows low and helps cover the soil. Our notes do not tell us how it helps with bugs.',
      activity: 'Look at how it covers the soil. Ask a grown-up what they notice.',
    };
  }
  if (/repels insects|pest repellent|pest deterrent|pesticid|insecticid/.test(text)) {
    return {
      help: 'Our notes mention bug protection, but growing this plant may not keep bugs away. Ask a grown-up to check.',
      activity: 'Find out about this plant with a grown-up. Do not make bug sprays or plant mixtures.',
    };
  }
  if (/\baromatic\b|\bfragrant\b|\bfragrance\b/.test(text)) {
    return {
      help: 'Our notes describe a smell. A smell does not mean it will keep bugs away.',
      activity: 'Ask a grown-up to help you learn about its smell. Do not pick or taste it.',
    };
  }
  return {
    help: 'Ask a grown-up to learn how this plant helps. Our notes do not explain its job with bugs yet.',
    activity: 'Look at the plant with a grown-up. What do you notice?',
  };
}
