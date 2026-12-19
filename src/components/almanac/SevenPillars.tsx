import FarmingMethods from '@/components/crop-oracle/FarmingMethods';

export interface PillarData { name: string; description: string; methods: string[] }
export const pillars: PillarData[] = [
  { name: 'Living soil', description: 'Soil contains roots, fungi, and tiny living things. Mulch, living roots, and gentle soil care help protect it.', methods: ['soil-care', 'fukuoka'] },
  { name: 'Soil and minerals', description: 'Different soils need different care. A grown-up checks a soil test before adding minerals or rock dust.', methods: ['terra-preta', 'biochar', 'hugelkultur'] },
  { name: 'Claims and traditions', description: 'Cultural meaning matters. It is different from proof that a method improves plants. Do not use fire, copper rods, or electrical equipment.', methods: ['electroculture', 'earth-acupuncture', 'agnihotra', 'songlines'] },
  { name: 'Farming inputs', description: 'JADAM and Korean Natural Farming are distinct modern approaches. Mixtures are for trained grown-ups. A Brix reading cannot promise nutrition or pest resistance.', methods: ['jadam', 'knf', 'fpj'] },
  { name: 'When to plant', description: 'Ask a grown-up about your climate, frost dates, and seed-packet directions. Moon calendars are traditions, not guarantees of a better harvest.', methods: ['biodynamic'] },
  { name: 'Air and water', description: 'Plants need air, light, and water. Observe leaves and soil. Do not add ozone or gases to your garden.', methods: ['permaculture', 'nile'] },
  { name: 'Next season', description: 'Many communities save seeds and rotate crops. Keep a record of what grew, and ask a grown-up which seeds are suitable to save.', methods: ['carver', 'sisters'] },
];

export function SevenPillars() {
  return <section aria-label="Seven garden learning topics" className="space-y-4 p-4 text-foreground">
    <h2 className="section-title">Seven ways to learn about gardens</h2>
    <p>These are this app’s learning groups, not seven ancient scientific laws. Explore the sources with a grown-up.</p>
    {pillars.map((pillar, index) => <details key={pillar.name} className="rounded-xl border border-border bg-card p-4">
      <summary className="min-h-11 text-xl font-bubble cursor-pointer">{index + 1}. {pillar.name}</summary>
      <p className="my-3">{pillar.description}</p>
      <FarmingMethods ids={pillar.methods} />
    </details>)}
  </section>;
}
export default SevenPillars;
