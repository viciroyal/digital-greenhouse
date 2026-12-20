import type { ReactNode } from 'react';
import GardenShoppingList from './GardenShoppingList';
import BedSizeCalculator, { type BedCalculatorProps } from './BedSizeCalculator';
import FarmingMethods from './FarmingMethods';
import StoryCard from './StoryCard';
import GoAndDoIt, { type GardenJob } from './GoAndDoIt';
import { Picture } from '@/components/layout/gardenPictures';
import { PictureButton, PictureLine, ToolPart } from '@/components/layout/toolParts';

interface ToolLesson { story: string; title: string; hint: string; steps: readonly string[]; safety: string; go: GardenJob; grownUps: string; adult: boolean }

/** Every tool shows the same four parts in the same order: What this is, What to do, Go and do it, For grown-ups. */
export const GARDEN_TOOL_LESSONS = {
  soil: { story: 'soil-care', title: 'Get the soil ready', hint: 'Soil is what plants grow in. This tool shows what soil can be made of.',
    steps: ['Find a pot or garden space with a grown-up.', 'Ask the grown-up to help choose soil for your plants.', 'Let the grown-up measure and mix anything added to the soil.'],
    safety: 'Ask a grown-up to do the digging, mixing and buying. Never taste a plant or mushroom you do not know.',
    go: { text: 'Pick up a little soil. Look at it. Feel it.', bring: 'Gloves, if you want them.', feel: 'Soil can feel wet and crumbly. Gloves are okay.', back: 'Come back and tell a grown-up what you saw.' },
    grownUps: 'This part lists soil ingredients and JADAM mixtures. Match every amount to a soil test and the product label.', adult: true },
  calendar: { story: 'nile', title: 'When to plant', hint: 'Each plant has a good time of year to start. This tool shows those times.',
    steps: ['Find your plant in the list.', 'Read when to plant it and how to start it.', 'Read the seed packet with a grown-up.'],
    safety: 'Ask a grown-up to check the seed packet and the weather before planting.',
    go: { text: 'Read the back of one seed packet.', bring: 'A seed packet and a grown-up.', back: 'Come back and find that plant in the list.' },
    grownUps: 'The planting times are estimates. Check your local frost dates and the seed packet.', adult: false },
  propagation: { story: 'fukuoka', title: 'Start my seeds', hint: 'Seeds need a pot, soil, water and light. This tool is your list of things to gather.',
    steps: ['Choose seeds with a grown-up.', 'Use the shopping list. Tick what you have ready.', 'Write your plant labels. Follow the seed packet together.'],
    safety: 'Ask a grown-up before touching seeds or soil. Never eat planting seeds. Wash your hands after gardening.',
    go: { text: 'Put the things from your list on a table.', bring: 'Your shopping list.', grownUp: true, back: 'Come back and tick what is ready.' },
    grownUps: 'This part has seed-starting details and a two-week checklist. Follow the seed packet first.', adult: true },
  pairing: { story: 'sisters', title: 'Choose plant neighbors', hint: 'Some plants are listed as good neighbors. This tool lets you try a list of neighbors.',
    steps: ['Press Choose a plant in an empty space.', 'Type the name of a plant you like.', 'Read the neighbor note with a grown-up.'],
    safety: 'Ask a grown-up to check sunlight, water, and room to grow before planting.',
    go: { text: 'Find two plants growing next to each other outside.', bring: 'Paper and a pencil.', back: 'Come back and choose two plant neighbors.' },
    grownUps: 'A neighbor note is not a promise. Check sunlight, water and room for each plant.', adult: false },
  scent: { story: 'permaculture', title: 'Plants that help with bugs', hint: 'Some plants bring helpful bugs. This tool shows plants you can learn about.',
    steps: ['Look at the plants.', 'Read how each one may help.', 'Pick one to learn about with a grown-up.'],
    safety: 'Ask a grown-up before touching or tasting a plant. Watch insects without touching them.',
    go: { text: 'Watch one bug in the garden. Do not touch it.', bring: 'Paper and a pencil.', back: 'Come back and learn about one helper plant.' },
    grownUps: 'These notes are for learning. They are not instructions for sprays or mixtures.', adult: false },
  hole: { story: 'carver', title: 'Plant a tree with a grown-up', hint: 'A new tree needs a hole, water and care. This tool is your list of things to gather.',
    steps: ['Choose a tree and a safe place with a grown-up.', 'Use the shopping list. Tick what you have ready.', 'Make a tree label. The grown-up does the digging and lifting.'],
    safety: 'Ask a grown-up to check for pipes and wires under the ground before digging. Stay away from the shovel. Wash your hands after gardening.',
    go: { text: 'Stand where the tree may go. Look up and around for room.', bring: 'A grown-up.', grownUp: true, back: 'Come back and tick what is ready.' },
    grownUps: 'This part has hole sizes and soil amounts. Check for pipes and wires before digging.', adult: true },
  suppliers: { story: 'jadam', title: 'Get supplies with a grown-up', hint: 'Gardens need seeds and supplies. This tool lists places where a grown-up can get them.',
    steps: ['Show your garden plan to a grown-up.', 'Make a list of what you need together.', 'The grown-up checks prices and opens shop links.'],
    safety: 'Ask a grown-up to do the buying. Do not open shop links by yourself.',
    go: { text: 'Count the seeds and pots you already have.', bring: 'Paper and a pencil.', back: 'Come back and show your list to a grown-up.' },
    grownUps: 'This part lists shops and helpers with links. Check prices and delivery yourself.', adult: true },
  modal: { story: 'songlines', title: 'Music & garden learning', hint: 'This app sorts plants into seven groups. Each group has a music name.',
    steps: ['Look at the seven plant groups.', 'Read the music names if you want to.', 'Close this tool. You do not need music words to grow a garden.'],
    safety: 'Ask a grown-up if a music word is new to you.',
    go: { text: 'Stand in the garden. Listen for one minute.', bring: 'Nothing.', back: 'Come back and close this tool.' },
    grownUps: 'This part explains the music names used to sort plants. It is this app’s own idea, not plant science.', adult: true },
} as const satisfies Record<string, ToolLesson>;

export type GardenToolId = keyof typeof GARDEN_TOOL_LESSONS;

/** `storyShown` is set when the pop-up already shows this tool's story above First / Then. */
export default function GardenToolLesson({ tool, onClose, children, bed, onEditBed, storyShown = false }: { tool: GardenToolId; onClose: () => void; children: ReactNode; bed?: BedCalculatorProps; onEditBed?: () => void; storyShown?: boolean }) {
  const lesson: ToolLesson = GARDEN_TOOL_LESSONS[tool];
  return (
    <section aria-label={`${lesson.title} lesson`} className="garden-tool-lesson my-4 space-y-5 rounded-2xl border border-border bg-card p-4 text-foreground sm:p-6">
      <PictureButton picture="back" onClick={onClose}>{onEditBed ? 'Back to garden tools' : 'Back to my garden plan'}</PictureButton>
      <h3 className="flex items-center gap-2 text-xl font-bubble"><Picture name={tool} className="h-6 w-6" />{lesson.title}</h3>
      {!storyShown && <StoryCard id={lesson.story} />}
      <ToolPart picture="about" title="What this is">
        <p>{lesson.hint}</p>
        {tool === 'soil' && <details className="rounded-xl border border-border p-3"><summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><Picture name="story" />Read where these farming ways come from</summary><FarmingMethods ids={['jadam', 'knf']} /></details>}
        {tool === 'pairing' && <details className="rounded-xl border border-border p-3"><summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><Picture name="story" />Read about the Three Sisters</summary><FarmingMethods ids={['sisters']} /></details>}
      </ToolPart>
      <ToolPart picture="steps" title="What to do">
        <ol className="list-decimal space-y-2 pl-6">{lesson.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <PictureLine picture="grownup" className="rounded-xl bg-secondary p-3">{lesson.safety}</PictureLine>
        {tool === 'propagation' && bed && (onEditBed ? <div className="space-y-2 rounded-xl bg-secondary p-3"><p>Your bed: {bed.estimate.spotsComplete ? '' : 'Part of the count. '}{bed.estimate.spotsTotal} planting spots. {bed.estimate.seedsTotal} seeds. Check the spacing before buying.</p><PictureButton picture="bed" onClick={onEditBed}>Change bed size or spacing</PictureButton></div> : <BedSizeCalculator {...bed} />)}
        {(tool === 'propagation' || tool === 'hole') && <GardenShoppingList key={tool} tool={tool} estimate={tool === 'propagation' ? bed?.estimate : undefined} />}
        {!lesson.adult && <div className="garden-tool-details">{children}</div>}
      </ToolPart>
      <GoAndDoIt job={lesson.go} />
      <ToolPart picture="grownup" title="For grown-ups">
        <p>{lesson.grownUps}</p>
        {lesson.adult && <details>
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 py-2 font-semibold"><Picture name="open" />{tool === 'modal' ? 'Open the music names' : 'Open the grown-up details'}</summary>
          <div className="garden-tool-details pt-3">{children}</div>
        </details>}
      </ToolPart>
    </section>
  );
}
