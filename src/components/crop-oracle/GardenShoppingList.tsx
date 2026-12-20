import { useGardenToolRecord } from '@/hooks/useGardenToolRecord';
import { Picture } from '@/components/layout/gardenPictures';
import { useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { seedNotice, type BedEstimate } from './bedEstimate';

const SUPPLIES = {
  propagation: [
    { id: 'seeds', name: 'Seed packets', amount: 'Enough seeds for your planting spaces — check the packet together', help: 'Packets hold different amounts. Some seeds go straight outside, not into a tray.' },
    { id: 'pots', name: 'Small pots or a seed tray', amount: 'Enough spaces for the seeds you plan to start', help: 'Use clean pots with holes in the bottom. Ask a grown-up to check the size.' },
    { id: 'mix', name: 'Seed-starting mix', amount: 'Enough to fill your pots or tray', help: 'Look for a bag marked seed-starting mix. A grown-up checks the bag size and fills the pots with you.' },
    { id: 'catch', name: 'A tray to catch water', amount: '1 tray that fits under your pots', help: 'This keeps water off the table. You may already have one.' },
    { id: 'water', name: 'A small watering can', amount: '1 to share', help: 'Borrow one if you can. A gentle sprinkle helps keep seeds in place.' },
    { id: 'labels', name: 'Plant labels and a pencil', amount: '1 label per plant name, and 1 pencil', help: 'Write the plant name and the date you plant the seeds.' },
  ],
  hole: [
    { id: 'tree', name: 'A young tree with its plant label', amount: '1 tree for this planting job', help: 'A grown-up checks that it suits your weather, sunshine, and space when fully grown.' },
    { id: 'gloves', name: 'Gardening gloves', amount: '1 pair for each helper', help: 'Choose gloves that fit. Ask a grown-up before touching the tree or soil.' },
    { id: 'shovel', name: 'A shovel for the grown-up', amount: '1 to borrow or share', help: 'The grown-up checks for underground pipes and wires before any digging. Stand away while they dig.' },
    { id: 'measure', name: 'A measuring tape', amount: '1 to borrow or share', help: 'Help read the numbers from a safe spot. The grown-up checks the tree label and measures the roots and hole.' },
    { id: 'water', name: 'A watering can or hose', amount: '1 that reaches the tree', help: 'Use water already available at home. The grown-up decides how much the tree needs.' },
    { id: 'mulch', name: 'Mulch to cover the ground', amount: 'Ask a grown-up how much your tree needs', help: 'Mulch is a loose cover, such as wood chips. A grown-up checks what to use and keeps it away from the trunk.' },
  ],
} as const;

export default function GardenShoppingList({ tool, estimate }: { tool: keyof typeof SUPPLIES; estimate?: BedEstimate }) {
  const [params] = useSearchParams();
  const list = useGardenToolRecord<{ quantity: string; ready: string[] }>(`shopping:${params.get('place') || 'main'}:${tool}`, { quantity: '', ready: [] });
  const items = SUPPLIES[tool];
  const title = tool === 'propagation' ? 'My seed shopping list' : 'My tree shopping list';
  const quantityKey = estimate ? JSON.stringify(estimate.rows.map(row => [row.plant.id, row.start, row.seeds, row.spots])) : '';
  const ready = list.value.quantity === quantityKey ? list.value.ready : list.value.ready.filter(id => id !== 'seeds');
  const setReady = (update: (current: string[]) => string[]) => list.save.mutate({ quantity: quantityKey, ready: update(ready) });

  if (list.load.isPending) return <p role="status">Loading shopping list…</p>;
  return (
    <section aria-label={title} className="my-5 rounded-2xl border border-border bg-background p-4 sm:p-5 text-foreground">
      <h4 className="text-xl font-bubble">{title}</h4>
      <p className="mt-2 text-base leading-relaxed">Look at home first. Borrow or reuse what you can. A grown-up does the buying. Tick each box when you have the item ready.</p>
      <p role="status" className="my-3 text-base font-semibold">{ready.length} of {items.length} items ready</p>
      <ul className="space-y-3">
        {items.map(item => (
          <li key={item.id} className={`rounded-xl border p-3 ${ready.includes(item.id) ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}>
            <div className="flex items-start gap-3">
              <Checkbox id={`${tool}-supply-${item.id}`} className="h-11 w-11 shrink-0 rounded-xl"
                disabled={list.load.isError || list.save.isPending} checked={ready.includes(item.id)} aria-describedby={`${tool}-supply-help-${item.id}`}
                onCheckedChange={checked => setReady(current => checked === true
                  ? current.includes(item.id) ? current : [...current, item.id]
                  : current.filter(id => id !== item.id))} />
              <div className="min-w-0 flex-1 text-base leading-relaxed">
                <label htmlFor={`${tool}-supply-${item.id}`} className="flex min-h-11 items-center cursor-pointer font-semibold">{item.name}</label>
                <div id={`${tool}-supply-help-${item.id}`}>
                  <p className="mt-1"><strong>How much:</strong> {item.id === 'seeds' && estimate
                    ? estimate.seedsComplete ? `Plan for ${estimate.seedsTotal} seeds for this bed. Check seeds per packet before buying.` : 'Choose your bed size, check spacing, and choose how to start each plant above.'
                    : item.amount}</p>
                  {item.id === 'seeds' && estimate && <ul className="mt-2 space-y-1">{estimate.rows.filter(row => row.seeds !== null).map(row => <li key={row.plant.id}>{row.plant.common_name || row.plant.name}: plan for {row.seeds} seeds.</li>)}</ul>}
                  <p className="mt-1">{item.help}</p>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {ready.length === items.length && <p className="mt-4 rounded-xl bg-primary/10 p-3 text-base font-semibold">Your supplies are ready! Show your list to a grown-up. Check together before you plant.</p>}
      {tool === 'propagation' && <details className="mt-4 rounded-xl border border-border p-3">
        <summary className="min-h-11 flex items-center gap-2 cursor-pointer text-base font-semibold"><Picture name="open" />How many seeds do I need?</summary>
        <ol className="mt-2 list-decimal pl-6 space-y-2 text-base leading-relaxed">
          <li>Measure your bed with a grown-up. Leave space for paths and each kind of plant.</li>
          <li>Read the packet’s plant spacing and row spacing. Mark the planting spots together. Count the spots for each plant.</li>
          <li>Follow the packet for how many seeds to sow. Some seeds will not sprout. A grown-up can help plan extras and remove extra seedlings later.</li>
          <li>Check how many seeds a packet holds before buying. Trees and some garden plants start as small plants, slips, or cloves — not seeds.</li>
        </ol>
        <p className="mt-3 text-base leading-relaxed">{seedNotice} The bed count uses equal strips and the plan’s spacing. Check the row spacing on the packet with a grown-up. The plants may need more room.</p>
      </details>}
      <div className="mt-4 rounded-xl bg-secondary p-3 text-base leading-relaxed">
        <h5 className="flex items-center gap-2 font-semibold"><Picture name="outside" />My helping job</h5>
        <p className="mt-1">{tool === 'propagation'
          ? 'Write the plant labels. Count your pots. With a grown-up, follow the seed packet for planting depth, water, and light.'
          : 'Write a label with your tree’s name. Gather your gloves and watering can. Help water only when the grown-up says it is safe.'}</p>
      </div>
      <p className="mt-3 text-base leading-relaxed">{tool === 'propagation'
        ? 'A grow light or heat mat is not on this basic list. Ask a grown-up if your seeds need one. Only a grown-up sets up electrical equipment or mixes ingredients.'
        : 'Do not buy soil powders, fertilizer, or tree supports unless a grown-up checks that this tree needs them. Only a grown-up digs, lifts the tree, or mixes soil ingredients.'}</p>
      <p className="mt-3 text-base leading-relaxed">{list.save.isError ? list.save.error.message : list.load.isError ? list.load.error.message : list.save.isPending ? "Saving shopping list…" : "Your ticks are saved as you change them. Check quantities again if your bed changes."}</p>
    </section>
  );
}