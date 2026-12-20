import type { ReactNode } from 'react';
import GardenShoppingList from './GardenShoppingList';
import BedSizeCalculator, { type BedCalculatorProps } from './BedSizeCalculator';
import FarmingMethods from './FarmingMethods';
import StoryCard from './StoryCard';

export const GARDEN_TOOL_LESSONS = {
  soil: { story: 'soil-care', title: 'Get the soil ready', hint: 'Find out what your plants need to grow in.', steps: ['Find a pot or garden space with a grown-up.', 'Ask them to help choose soil for your plants.', 'Let a grown-up measure and mix any soil additives.'], adult: true },
  calendar: { story: 'nile', title: 'When to plant', hint: 'See when to start each plant.', steps: ['Find your plant below.', 'Read when to plant and how to start.', 'Check the seed packet and weather with a grown-up.'], adult: false },
  propagation: { story: 'fukuoka', title: 'Start my seeds', hint: 'Gather supplies and start seeds with a grown-up.', steps: ['Choose seeds with a grown-up. Read when and where to plant them.', 'Use the shopping list below. Tick what you have ready.', 'Write your plant labels. Follow the seed packet together.'], adult: true },
  pairing: { story: 'sisters', title: 'Choose plant neighbors', hint: 'Explore plants that can grow together.', steps: ['Tap Choose a plant in an empty space.', 'Search for a plant you like.', 'Read the neighbor note together. Ask a grown-up to check sunlight, water, and room to grow.'], adult: false },
  scent: { story: 'permaculture', title: 'Plants that help with bugs', hint: 'Explore helper plants for your garden.', steps: ['Look at the plants.', 'Read how each one may help.', 'Pick one to learn about with a grown-up.'], adult: false },
  hole: { story: 'carver', title: 'Plant a tree with a grown-up', hint: 'Gather supplies and help care for a new tree.', steps: ['Choose a tree and a safe place with a grown-up.', 'Use the shopping list below. Tick what you have ready.', 'Make a tree label. Let the grown-up do the digging and lifting.'], adult: true },
  suppliers: { story: 'jadam', title: 'Get supplies with a grown-up', hint: 'Find places to get seeds and supplies.', steps: ['Show your garden plan to a grown-up.', 'Make a list of what you need together.', 'Let the grown-up check prices and open shop links.'], adult: true },
  modal: { story: 'songlines', title: 'Music & garden learning', hint: 'Explore the music ideas behind the garden.', steps: ['Plants are grouped like notes in a song.', 'Explore the music names if you are curious.', 'You do not need music words to make your garden.'], adult: true },
} as const;

export type GardenToolId = keyof typeof GARDEN_TOOL_LESSONS;

/** `storyShown` is set when the pop-up already shows this tool's story above First / Then. */
export default function GardenToolLesson({ tool, onClose, children, bed, onEditBed, storyShown = false }: { tool: GardenToolId; onClose: () => void; children: ReactNode; bed?: BedCalculatorProps; onEditBed?: () => void; storyShown?: boolean }) {
  const lesson = GARDEN_TOOL_LESSONS[tool];
  return (
    <section aria-label={`${lesson.title} lesson`} className="garden-tool-lesson rounded-2xl border border-border bg-card p-4 sm:p-6 my-4 text-foreground">
      <button onClick={onClose} className="min-h-11 px-3 mb-3 rounded-xl border border-border text-sm font-semibold">{onEditBed ? '← Back to garden tools' : '← Back to my garden plan'}</button>
      <h3 className="text-xl font-bubble mb-2">{lesson.title}</h3>
      {!storyShown && <div className="mb-3"><StoryCard id={lesson.story} /></div>}
      <p className="text-base mb-3">{lesson.hint}</p>
      {tool === 'soil' && <details className="my-3 rounded-xl border border-border p-3"><summary className="min-h-11 cursor-pointer font-semibold">Learn where these farming ideas come from</summary><FarmingMethods ids={['jadam', 'knf']} /></details>}
      {tool === 'pairing' && <details className="my-3 rounded-xl border border-border p-3"><summary className="min-h-11 cursor-pointer font-semibold">Learn about the Three Sisters</summary><FarmingMethods ids={['sisters']} /></details>}
      <ol className="list-decimal pl-6 space-y-2 text-base leading-relaxed">
        {lesson.steps.map(step => <li key={step}>{step}</li>)}
      </ol>
      <p className="my-4 rounded-xl bg-secondary p-3 text-sm leading-relaxed">{tool === 'pairing' ? 'Ask a grown-up to check sunlight, water, and room to grow before planting.' : tool === 'calendar' ? 'Check the seed packet and local weather with a grown-up before planting.' : tool === 'scent' ? 'Ask a grown-up before touching or tasting a plant. Watch insects without touching them.' : tool === 'propagation' ? 'Ask a grown-up before touching seeds or soil. Never eat planting seeds. Wash your hands after gardening.' : tool === 'hole' ? 'A grown-up must check underground pipes and wires before digging. Stay away from the shovel. Wash your hands after gardening.' : 'Grown-up help needed for digging, soil additives, mixtures and purchases. Never taste an unknown plant or mushroom.'}</p>
      {tool === 'propagation' && bed && (onEditBed ? <div className="my-4 rounded-xl bg-secondary p-3"><p className="text-base mb-2">Your bed estimate: {bed.estimate.spotsComplete ? '' : 'Partial estimate: '}{bed.estimate.spotsTotal} known planting spots · {bed.estimate.seedsTotal} seeds. Check spacing and starting choices before buying.</p><button className="scene-button" onClick={onEditBed}>Change bed size or spacing</button></div> : <BedSizeCalculator {...bed} />)}
      {(tool === 'propagation' || tool === 'hole') && <GardenShoppingList key={tool} tool={tool} estimate={tool === 'propagation' ? bed?.estimate : undefined} />}
      {lesson.adult ? (
        <details className="mt-4">
          <summary className="min-h-11 py-3 cursor-pointer font-semibold">{tool === 'modal' ? 'More details — music names' : 'For grown-ups — more details'}</summary>
          <div className="garden-tool-details pt-3">{children}</div>
        </details>
      ) : <div className="garden-tool-details mt-4">{children}</div>}
    </section>
  );
}