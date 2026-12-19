import { useId, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { needsOtherStarts, seedNotice, uniquePlants, type BedPlant, type BedSettings, type BedEstimate } from './bedEstimate';
import { bedSizeInFeet, displayBedSize, type BedUnit } from './bedUnits';

export interface BedCalculatorProps {
  plants: BedPlant[];
  settings: BedSettings;
  onChange: (settings: BedSettings) => void;
  estimate: BedEstimate;
  persistence?: { message: string; onSave?: () => void; busy: boolean; canSave: boolean; onSignIn?: () => void };
}

export default function BedSizeCalculator({ plants, settings, onChange, estimate, persistence }: BedCalculatorProps) {
  const id = useId();
  const [selectedPlant, setSelectedPlant] = useState<string | null>(null);
  const [unit, setUnit] = useState<BedUnit>('feet');
  const changeChoice = (plantId: string, patch: Partial<BedSettings['choices'][string]>) => onChange({ ...settings, choices: { ...settings.choices, [plantId]: { included: true, start: '', spacing: '', ...settings.choices[plantId], ...patch } } });
  return (
    <section aria-label="My garden bed size" className="my-4 rounded-2xl border border-border bg-background p-4 sm:p-5 text-foreground space-y-4">
      <h4 className="bed-calculator-title text-xl font-bubble">My garden bed size</h4>
      <p className="text-base leading-relaxed">Ask a grown-up to help measure. Measure the space you can plant in. Do not include paths.</p>
      <div className="flex gap-2" aria-label="Bed measurement units">
        {(['feet','inches'] as const).map(value => <button key={value} className="scene-button" aria-pressed={unit === value} onClick={() => setUnit(value)}>{value === 'feet' ? 'Feet' : 'Inches'}</button>)}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[[4,4],[4,8],[10,10]].map(([w,l]) => <button key={`${w}-${l}`} aria-label={`${unit === 'feet' ? w : w * 12} × ${unit === 'feet' ? l : l * 12} ${unit}`} className="min-h-11 rounded-xl border border-border px-3 py-2 text-base aria-pressed:bg-primary/15 aria-pressed:border-primary" aria-pressed={!settings.custom && settings.width === String(w) && settings.length === String(l)} onClick={() => onChange({ ...settings, width: String(w), length: String(l), custom: false })}><span className="block">{unit === 'feet' ? w : w * 12} × {unit === 'feet' ? l : l * 12} {unit}</span><span aria-hidden="true" className="block text-sm text-muted-foreground">{unit === 'feet' ? `${w * 12} × ${l * 12} inches` : `${w} × ${l} feet`}</span></button>)}
        <button className="min-h-11 rounded-xl border border-border px-3 py-2 text-base aria-pressed:bg-primary/15 aria-pressed:border-primary" aria-pressed={settings.custom} onClick={() => onChange({ ...settings, custom: true })}>My own size</button>
      </div>
      {settings.custom && <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(['width','length'] as const).map(key => <div key={key}><label htmlFor={`${id}-${key}`} className="block text-base mb-1">Bed {key} in {unit}</label><input id={`${id}-${key}`} type="number" min="0.01" step="any" inputMode="decimal" value={displayBedSize(settings[key], unit)} onChange={e => onChange({ ...settings, [key]: bedSizeInFeet(e.target.value, unit) })} className="min-h-11 w-full min-w-0 rounded-xl border border-border bg-card px-3 text-base" /></div>)}
      </div>}
      {!estimate.validSize && <p className="text-base">Choose a bed size, or enter a positive width and length.</p>}
      <fieldset className="space-y-2"><legend className="text-base font-semibold mb-2">Which plants go in this bed?</legend>
        {uniquePlants(plants).map(plant => <div key={plant.id} className="flex items-center gap-3"><Checkbox id={`${id}-${plant.id}`} className="h-11 w-11 shrink-0 rounded-xl" checked={settings.choices[plant.id]?.included !== false} onCheckedChange={checked => changeChoice(plant.id, { included: checked === true })} /><label htmlFor={`${id}-${plant.id}`} className="min-h-11 flex items-center cursor-pointer text-base">{plant.common_name || plant.name}</label></div>)}
      </fieldset>
      <p className="text-base leading-relaxed">Each plant type gets an equal strip across the bed’s width, running the full bed length. Each strip can hold several plants. This does not change your garden plan.</p>
      {estimate.rows.length === 0 && <p className="text-base">Choose at least one plant for this bed.</p>}
      <div className="scene-plant-picker flex flex-wrap gap-2" aria-label="Plant spacing choices">{estimate.rows.map(row => <button key={row.plant.id} className="scene-button" aria-pressed={(selectedPlant || estimate.rows[0]?.plant.id) === row.plant.id} onClick={() => setSelectedPlant(row.plant.id)}>{row.plant.common_name || row.plant.name}</button>)}</div>
      {estimate.rows.map(row => <article key={row.plant.id} data-scene-selected={(selectedPlant && estimate.rows.some(r => r.plant.id === selectedPlant) ? selectedPlant : estimate.rows[0]?.plant.id) === row.plant.id} aria-label={`Bed estimate for ${row.plant.common_name || row.plant.name}`} className="scene-plant-estimate rounded-xl border border-border bg-card p-3 space-y-2 text-base leading-relaxed">
        <h5 className="font-semibold">{row.plant.common_name || row.plant.name}</h5>
        {estimate.validSize && <p>Your section: {Number(((row.stripWidth || 0) * (unit === 'inches' ? 12 : 1)).toFixed(2))} {unit} wide × {displayBedSize(settings.length, unit)} {unit} long</p>}
        <p>{row.spacing !== null ? `Space between plants: ${row.spacing} inches${row.override ? ' (checked for this estimate)' : ' (using the larger value if a range is listed)'}` : 'Ask a grown-up to check spacing.'}</p>
        <details><summary className="min-h-11 flex items-center cursor-pointer">Check spacing with a grown-up</summary>
          <label className="block" htmlFor={`${id}-spacing-${row.plant.id}`}>Spacing in inches for {row.plant.common_name || row.plant.name}</label>
          <input id={`${id}-spacing-${row.plant.id}`} type="number" min="0.01" step="any" inputMode="decimal" className="min-h-11 w-full min-w-0 rounded-xl border border-border bg-background px-3" value={settings.choices[row.plant.id]?.spacing || ''} onChange={e => changeChoice(row.plant.id, { spacing: e.target.value })} />
          <p className="text-sm mt-2">Leave blank to use the plan’s spacing. Check both plant and row spacing on the packet; this estimate uses one spacing in both directions.</p>
        </details>
        {row.spots !== null && <p className="font-semibold">About {row.spots} plants fit.</p>}
        {row.spots === 0 && <p>This section is too small at this spacing. Try fewer plant types or a bigger bed.</p>}
        {needsOtherStarts(row.plant) && <p>Grown-up help: this plant may need a young tree, cloves, slips, cuttings, or other starts instead of seeds. Tree and fungi placement needs its own grown-up plan; this grid is not a tree-planting recommendation.</p>}
        <fieldset><legend className="mb-2 font-semibold">How will you start {row.plant.common_name || row.plant.name}?</legend><div className="flex flex-wrap gap-2">
          <button disabled={needsOtherStarts(row.plant)} aria-pressed={row.start === 'seeds'} className="min-h-11 rounded-xl border border-border px-3 aria-pressed:bg-primary/15 aria-pressed:border-primary disabled:opacity-50" onClick={() => changeChoice(row.plant.id, { start: 'seeds' })}>Seeds</button>
          <button aria-pressed={row.start === 'starts'} className="min-h-11 rounded-xl border border-border px-3 aria-pressed:bg-primary/15 aria-pressed:border-primary" onClick={() => changeChoice(row.plant.id, { start: 'starts' })}>Small plants / other starts</button>
        </div></fieldset>
        {!row.start && <p>Choose how you will start this plant.</p>}
        {row.seeds !== null && <p className="font-semibold">Plan for {row.seeds} seeds.</p>}
        {row.start === 'starts' && row.spots !== null && <p>Plan for {row.spots} small plants / other starts. Check the right kind with a grown-up.</p>}
      </article>)}
      {estimate.validSize && estimate.rows.length > 0 && <div role="status" className="rounded-xl bg-secondary p-3 text-base space-y-2" aria-live="polite">
        <p>{estimate.spotsComplete ? 'Bed total' : 'Partial bed total'}: about {estimate.spotsTotal} planting spots{estimate.spotsComplete ? '.' : ' (some spacing still needs checking).'}</p>
        <p>{estimate.seedsComplete ? 'Seed shopping estimate' : 'Partial seed estimate'}: {estimate.seedsTotal} seeds{estimate.seedsComplete ? '.' : ' — confirm spacing and how to start every plant.'}</p>
        <p>Small plants / other starts: {estimate.startsTotal}.</p>
      </div>}
      <p className="text-sm leading-relaxed">{seedNotice}</p>
      <p className="text-sm leading-relaxed">Check seeds per packet before buying. This is a simple grid estimate, not a promise that the plants are good neighbors. Ask a grown-up to check room, row spacing, and your planting layout.</p>
      {persistence ? <div className="rounded-xl border border-border p-3 space-y-2">
        <p aria-live="polite" className="text-base">{persistence.message}</p>
        {persistence.onSave && <button onClick={persistence.onSave} disabled={persistence.busy || !persistence.canSave} className="min-h-11 rounded-xl bg-primary text-primary-foreground px-4 disabled:opacity-50">{persistence.busy ? 'Saving bed settings…' : 'Save bed settings'}</button>}
        {persistence.onSignIn && <button onClick={persistence.onSignIn} className="min-h-11 rounded-xl border border-border px-4">Sign in to save bed settings</button>}
        <p className="text-sm">Save after making changes. Your latest saved bed and plant choices return when you reload. This does not replace items in My saved garden plans.</p>
      </div> : <p className="text-sm leading-relaxed">Estimate one bed at a time. Bed settings stay while this plan is open.</p>}
    </section>
  );
}