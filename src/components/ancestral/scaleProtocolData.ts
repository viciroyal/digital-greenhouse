import { AccessScale } from './ScaleToggle';

/**
 * SCALE-ADAPTIVE PROTOCOL DATA
 * 
 * The Fractal Law: Science applies at every scale, but Tools change based on Access.
 * Each protocol adapts its tools and methods while preserving the core science.
 */

export interface ScaledProtocolStep {
  step: number;
  title: string;
  description?: string;
  tool?: string;
  action?: string;
  source?: string;
}

export interface ScaleProtocolConfig {
  science: string;
  steps: Record<AccessScale, ScaledProtocolStep[]>;
}

/** Child-safe observation tasks. Mixing, fire and experimental equipment are not children's jobs. */
const steps = (titles: [string, string][]): Record<AccessScale, ScaledProtocolStep[]> => {
  const list = titles.map(([title, action], i) => ({ step: i + 1, title, action, tool: 'A grown-up, paper and a pencil' }));
  return { seed: list, sprout: list, canopy: list };
};
export const level0Protocol: ScaleProtocolConfig = {
  science: 'Compost, worm castings and biochar are different materials. Amazonian dark earth formed through Indigenous soil care over generations. A fresh mixture is not the same historical soil.',
  steps: steps([
    ['Look at soil life', 'Observe soil and fallen leaves with a grown-up. Do not taste or collect unknown organisms.'],
    ['Learn about compost', 'Draw how safe plant scraps break down. A grown-up manages the compost pile or worm bin.'],
    ['Ask before adding anything', 'A grown-up checks the soil and suitable products. Do not burn, crush charcoal, or make microbial mixtures.'],
    ['Write what you noticed', 'Record your observation in your personal journal. No soil result is guaranteed.'],
  ]),
};
export const level1Protocol: ScaleProtocolConfig = {
  science: 'Roots need air and water. Reducing unnecessary digging can protect soil structure; compacted soil needs a grown-up’s assessment.',
  steps: steps([
    ['Look at your growing space', 'With a grown-up, find safe paths and notice where water goes.'],
    ['Keep soil covered', 'Ask which mulch or cover crop suits this bed.'],
    ['Leave tools to grown-ups', 'Stand clear while an adult digs or loosens soil.'],
    ['Compare next week', 'Draw changes in roots, leaves or the soil surface.'],
  ]),
};
export const level2Protocol: ScaleProtocolConfig = {
  science: 'Minerals are nutrients, not a guaranteed magnetic treatment. Soil color alone does not tell you which nutrients are missing.',
  steps: steps([
    ['Observe your plant', 'Look at leaves without tasting them.'],
    ['Ask about a soil test', 'A grown-up can check whether the soil needs a change.'],
    ['Read a label together', 'A grown-up checks the correct product and amount. Do not make salt, ash or mineral mixtures.'],
    ['Make a comparison', 'Record changes without promising that one ingredient caused them.'],
  ]),
};
export const level3Protocol: ScaleProtocolConfig = {
  science: 'Copper spirals, sound frequencies and landscape energy ideas are not established ways to feed crops. Religious fire traditions have meanings distinct from scientific evidence.',
  steps: steps([
    ['Ask what the claim says', 'Read the cultural context and evidence notes together.'],
    ['Observe real conditions', 'Notice sunlight, water and leaves. Do not install rods or wires.'],
    ['Compare tradition and evidence', 'Ask what has been measured. Do not light fires or copy sacred rituals as farming tricks.'],
    ['Write a question', 'Keep your question in your learning journal.'],
  ]),
};
export const level4Protocol: ScaleProtocolConfig = {
  science: 'A Brix meter estimates dissolved solids. It cannot prove every plant is nutritious, safe to eat or free of pests. KNF and JADAM are distinct modern Korean approaches.',
  steps: steps([
    ['Observe without tasting', 'Photograph or draw a plant with a grown-up. Never taste an unidentified leaf.'],
    ['Learn the method name', 'Read where JADAM or KNF comes from.'],
    ['Leave preparations to trained adults', 'Do not make, taste or spray fermented liquids or pesticides.'],
    ['Record what you learned', 'Your journal records personal learning, not a laboratory test or certification.'],
  ]),
};
export const level5Protocol: ScaleProtocolConfig = {
  science: 'Seed saving is practiced by many cultures. Seeds from hybrids may grow differently from their parents; choose suitable varieties with a grown-up.',
  steps: steps([
    ['Choose a suitable plant', 'Ask a grown-up which variety is safe and suitable for saving seed.'],
    ['Watch seeds mature', 'Different plants need different timing. Check a reliable guide together.'],
    ['Let a grown-up prepare seeds', 'Do not handle unknown molds or ferment seeds on your own.'],
    ['Label the seeds', 'Write the plant name, date and source. A grown-up chooses dry, suitable storage.'],
  ]),
};

// Get protocol config by level
export const getProtocolByLevel = (level: number): ScaleProtocolConfig | null => {
  switch (level) {
    case 0: return level0Protocol;
    case 1: return level1Protocol;
    case 2: return level2Protocol;
    case 3: return level3Protocol;
    case 4: return level4Protocol;
    case 5: return level5Protocol;
    default: return null;
  }
};
