import { useId, useState } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { bedRulerTicks, buildBedDiagram, feetAndInches, measuredSpot, type BedSpotSelection } from './bedDiagram';
import { type BedPlant, type BedSettings } from './bedEstimate';

export default function GardenBedDiagram({ settings, plants, changed = false, missingPlants = false, mode = 'full', selection, onSelect }: {
  settings: BedSettings; plants: BedPlant[]; changed?: boolean; missingPlants?: boolean; mode?: 'full' | 'scene' | 'details';
  selection?: BedSpotSelection | null; onSelect?: (selection: BedSpotSelection) => void;
}) {
  const id = useId().replace(/:/g, '');
  const [localSelection, setLocalSelection] = useState<BedSpotSelection | null>(null);
  const { width, length, strips, estimate } = buildBedDiagram(settings, plants);
  const chosen = selection ?? localSelection;
  const active = strips.find(strip => strip.plant.id === chosen?.plantId) ?? strips.find(strip => strip.spots > 0) ?? strips[0];
  const row = active?.plant.id === chosen?.plantId ? chosen.row : 1;
  const column = active?.plant.id === chosen?.plantId ? chosen.column : 1;
  const spot = active ? measuredSpot(active, row, column) : null;
  const select = (value: BedSpotSelection) => { setLocalSelection(value); onSelect?.(value); };
  const drawable = estimate.validSize && strips.length > 0 && !missingPlants;
  const margin = Math.max(width, length) * 0.15;
  const fontSize = Math.max(width, length) * 0.027;
  const color = 'hsl(var(--primary))';
  const foreground = 'hsl(var(--foreground))';
  const border = 'hsl(var(--border))';
  return <section aria-label="My saved bed diagram" className={mode === 'scene' ? 'bed-scene' : 'my-4 rounded-2xl border border-border bg-card p-4 text-foreground space-y-4'}>
    {mode !== 'scene' && <><h3 className="text-xl sm:text-2xl font-bubble">Where my plants go</h3>
      <p className="text-base leading-relaxed">Use your last saved bed to mark spots outdoors. Start at the top-left corner. Columns go across →. Rows go down ↓.</p></>}
    {changed && <p role="status" className="rounded-xl bg-secondary p-3 text-base">You have new changes. Tap Save bed settings to update this picture.</p>}
    {missingPlants && <p role="alert">A saved plant is no longer available. Check your plan and save again before using this picture.</p>}
    {!estimate.validSize && <p>Choose a bed size and tap Save bed settings to make your picture.</p>}
    {estimate.validSize && strips.length === 0 && <p>Choose plants for this bed and save again.</p>}
    {drawable && <>
      <p className="font-semibold text-base">{feetAndInches(width)} wide × {feetAndInches(length)} long · {estimate.spotsComplete ? 'About' : 'At least'} {estimate.spotsTotal} planting spots</p>
      {mode !== 'details' && <TransformWrapper key={JSON.stringify(settings)} minScale={1} maxScale={8} wheel={{ step: 0.08 }} centerZoomedOut>
        {({ zoomIn, zoomOut, resetTransform }) => <>
          <div className={mode === 'scene' ? 'grid grid-cols-3 gap-2 shrink-0' : 'flex flex-wrap gap-2'}>
            <button className="min-h-11 rounded-xl border border-border px-4" onClick={() => zoomIn()}>Zoom in</button>
            <button className="min-h-11 rounded-xl border border-border px-4" onClick={() => zoomOut()}>Zoom out</button>
            <button aria-label="Show whole bed" className="min-h-11 rounded-xl border border-border px-4" onClick={() => resetTransform()}>{mode === 'scene' ? 'Fit bed' : 'Show whole bed'}</button>
          </div>
          <div className={mode === 'scene' ? 'bed-scene-surface' : 'rounded-xl border border-border overflow-hidden bg-background'} data-testid="bed-diagram-surface">
            <TransformComponent wrapperStyle={{ width: '100%', height: mode === 'scene' ? '100%' : undefined, touchAction: 'none' }} contentStyle={{ width: '100%', height: mode === 'scene' ? '100%' : undefined }}>
              <svg role="img" aria-label={`Saved garden bed, ${settings.width} by ${settings.length} feet, ${estimate.spotsTotal} known planting spots`} viewBox={`${-margin} ${-margin} ${width + margin * 2} ${length + margin * 2}`} className="block w-full" style={{ height: mode === 'scene' ? '100%' : 'clamp(240px, 50vw, 480px)' }} preserveAspectRatio="xMidYMid meet">
                <title>Measured garden bed. Rulers start at the top-left corner. Dots mark plant centers; grid lines join rows and columns.</title>
                <g fill={foreground} fontSize={fontSize}>
                  <text x={width / 2} y={-margin * 0.78} textAnchor="middle">Across → · feet &amp; inches</text>
                  {bedRulerTicks(width).map((tick, i, ticks) => <g key={tick}>
                    <line x1={tick} x2={tick} y1={0} y2={-margin * 0.18} stroke={foreground} strokeWidth={fontSize / 15} />
                    <text x={tick} y={-margin * 0.35} textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}>{feetAndInches(tick)}</text>
                  </g>)}
                  {bedRulerTicks(length).map(tick => <g key={tick}>
                    <line x1={0} x2={-margin * 0.12} y1={tick} y2={tick} stroke={foreground} strokeWidth={fontSize / 15} />
                    <text x={-margin * 0.2} y={tick} textAnchor="end" dominantBaseline="middle" transform={`rotate(-90 ${-margin * 0.2} ${tick})`}>{feetAndInches(tick)}</text>
                  </g>)}
                  <text x={width / 2} y={length + margin * 0.65} textAnchor="middle">Top-left corner = 0 ft 0 in · Rows go down ↓</text>
                </g>
                {strips.map(strip => {
                  const spacing = strip.spacing || 1;
                  const radius = Math.min(spacing * 0.16, Math.min(width, length) * 0.025);
                  return <g key={strip.plant.id}>
                    <rect x={strip.x} y={0} width={strip.width} height={length} fill={color} fillOpacity={strip.index % 2 ? 0.13 : 0.06} stroke={border} strokeWidth={width / 300} />
                    <text x={strip.x + strip.width / 2} y={Math.min(length * 0.06, 4)} textAnchor="middle" dominantBaseline="middle" fill={foreground} fontSize={Math.min(strip.width * 0.22, length * 0.05, 5)}>{strip.index + 1}</text>
                    {strip.spots !== null && strip.spots > 0 && <>
                      <defs><pattern id={`${id}-${strip.index}`} x={strip.firstX - spacing / 2} y={strip.firstY - spacing / 2} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
                        <path d={`M ${spacing / 2} 0 V ${spacing} M 0 ${spacing / 2} H ${spacing}`} stroke={foreground} strokeOpacity={0.2} strokeWidth={Math.min(width, length) / 500} />
                        <circle cx={spacing / 2} cy={spacing / 2} r={radius} fill={color} />
                      </pattern></defs>
                      <rect x={strip.firstX - spacing / 2} y={strip.firstY - spacing / 2} width={strip.columns * spacing} height={strip.rows * spacing} fill={`url(#${id}-${strip.index})`} />
                    </>}
                  </g>;
                })}
                <rect x={0} y={0} width={width} height={length} fill="none" stroke={foreground} strokeWidth={Math.min(width, length) / 200} />
                {spot && <g data-testid="measured-spot" aria-label={`Strip ${active.index + 1}, row ${row}, column ${column}`}>
                  <path d={`M 0 ${spot.y} H ${spot.x} V 0`} fill="none" stroke={foreground} strokeWidth={Math.min(width, length) / 250} strokeDasharray={`${fontSize} ${fontSize / 2}`} />
                  <circle cx={spot.x} cy={spot.y} r={Math.min(active.spacing * 0.3, Math.min(width, length) * 0.04)} fill="none" stroke={foreground} strokeWidth={Math.min(width, length) / 150} />
                </g>}
              </svg>
            </TransformComponent>
          </div>
        </>}
      </TransformWrapper>}
      {mode === 'scene' ? <p className="text-sm text-muted-foreground">{spot ? `Ring: strip ${active.index + 1}, row ${row}, column ${column}. ` : ''}Tap Mark plant spots for measurements.</p> : <>
        <div aria-label="Choose a strip" className="flex flex-wrap gap-2">
          {strips.map(strip => <button key={strip.plant.id} className="scene-button" aria-pressed={active?.plant.id === strip.plant.id} onClick={() => select({ plantId: strip.plant.id, row: 1, column: 1 })}>{strip.index + 1}. {strip.plant.common_name || strip.plant.name}</button>)}
        </div>
        {active && <article aria-label="Measure a planting spot" className="rounded-xl border border-border p-4 space-y-3">
          <h4 className="font-semibold text-lg">{active.index + 1}. {active.plant.common_name || active.plant.name}</h4>
          {active.spots === null ? <p>Check this plant’s spacing with a grown-up and save again. Its planting spots are not shown yet.</p> : active.spots === 0 ? <p>No plants fit in this strip at the saved spacing. Choose fewer plant types or a bigger bed, then save.</p> : <>
            <p>{active.columns} columns across × {active.rows} rows down · {active.spots} spots</p>
            <p>Keep {feetAndInches(active.spacing)} between plant centers in both directions.</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">Row (1–{active.rows})<input className="w-full min-h-11 rounded-xl border border-border bg-background px-3" aria-label="Planting row" type="number" min={1} max={active.rows} step={1} value={row} onChange={e => select({ plantId: active.plant.id, row: Number(e.target.value), column })} /></label>
              <label className="space-y-1">Column (1–{active.columns})<input className="w-full min-h-11 rounded-xl border border-border bg-background px-3" aria-label="Planting column" type="number" min={1} max={active.columns} step={1} value={column} onChange={e => select({ plantId: active.plant.id, row, column: Number(e.target.value) })} /></label>
            </div>
            {spot ? <div role="status" className="rounded-xl bg-secondary p-3 space-y-2">
              <p className="font-semibold">Strip {active.index + 1} · Row {row} · Column {column}</p>
              <p>From the bed’s left edge: <strong>{feetAndInches(spot.x)}</strong></p>
              <p>From the bed’s top edge: <strong>{feetAndInches(spot.y)}</strong></p>
              <p>Ask a grown-up to put a plant label where these two measurements meet. Close this window to see the ring on your picture.</p>
            </div> : <p role="alert">Choose a whole row and column number within the ranges above.</p>}
          </>}
        </article>}
        <details><summary className="min-h-11 flex items-center cursor-pointer">All rows and columns</summary>
          <ol className="space-y-3">{strips.map(strip => <li key={strip.plant.id} className="rounded-xl border border-border p-3 text-base leading-relaxed">
            <p className="font-semibold">{strip.index + 1}. {strip.plant.common_name || strip.plant.name}</p>
            {strip.spots > 0 ? <><p>{strip.columns} columns × {strip.rows} rows · {strip.spots} spots</p>
              <p>First column: {feetAndInches(strip.firstX)} from the bed’s left edge. First row: {feetAndInches(strip.firstY)} from the top.</p>
              <p>Add {feetAndInches(strip.spacing)} for each next column or row.</p></> : <p>{strip.spots === null ? 'Check spacing and save again.' : 'No spots fit at this spacing.'}</p>}
          </li>)}</ol>
        </details>
        <p className="text-sm text-muted-foreground">Measurements round to the nearest ⅛ inch. The grid uses your saved spacing and equal plant strips; it does not add paths. Row and column choices only help you measure — they do not change or save your bed.</p>
        <p className="text-base leading-relaxed">Use a tape measure with a grown-up. Check the packet’s plant and row spacing, sunlight, and room to reach your plants. This simple layout does not check plant neighbors. Trees and fungi need a separate grown-up layout.</p>
      </>}
    </>}
  </section>;
}
