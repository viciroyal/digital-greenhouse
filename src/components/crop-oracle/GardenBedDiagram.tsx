import { useId, useState } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { bedRulerTicks, buildBedDiagram, buildGardenLayout, canMarkWholeStrip, countMarks, feetAndInches, isMarked, markWholeStrip, measuredSpot, toggleMark, MAX_BED_MARKS, type BedMarks, type BedSpotSelection } from './bedDiagram';
import { type BedPlant, type BedSettings } from './bedEstimate';

export default function GardenBedDiagram({ settings, plants, changed = false, missingPlants = false, mode = 'full', selection, onSelect, marks, onMarksChange, onOpenTask }: {
  settings: BedSettings; plants: BedPlant[]; changed?: boolean; missingPlants?: boolean; mode?: 'full' | 'scene' | 'details' | 'layout';
  selection?: BedSpotSelection | null; onSelect?: (selection: BedSpotSelection) => void;
  marks?: BedMarks; onMarksChange?: (marks: BedMarks) => void; onOpenTask?: (task: 'details' | 'layout') => void;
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
  const [localMarks, setLocalMarks] = useState<BedMarks>({});
  const layout = buildGardenLayout(strips, marks ?? localMarks);
  const setMarks = (value: BedMarks) => { setLocalMarks(value); onMarksChange?.(value); };
  const activeMarks = active ? layout.marks[active.plant.id]?.length ?? 0 : 0;
  const marked = !!spot && isMarked(layout.marks, active.plant.id, row, column);
  const full = countMarks(layout.marks) >= MAX_BED_MARKS;
  const background = 'hsl(var(--background))';
  const drawable = estimate.validSize && strips.length > 0 && !missingPlants;
  const margin = Math.max(width, length) * 0.15;
  const fontSize = Math.max(width, length) * 0.027;
  const color = 'hsl(var(--primary))';
  const foreground = 'hsl(var(--foreground))';
  const border = 'hsl(var(--border))';
  return <section aria-label="My saved bed diagram" className={mode === 'scene' ? 'bed-scene' : 'my-4 rounded-2xl border border-border bg-card p-4 text-foreground space-y-4'}>
    {mode === 'layout' ? <><h3 className="text-xl sm:text-2xl font-bubble">Which plants go where</h3>
      <p className="text-base leading-relaxed">This is your garden from above. Each numbered circle is a spot you marked. The number matches a plant in the list.</p></>
    : mode !== 'scene' && <><h3 className="text-xl sm:text-2xl font-bubble">Where my plants go</h3>
      <p className="text-base leading-relaxed">Use your last saved bed to mark spots outdoors. Start at the top-left corner. Columns go across →. Rows go down ↓.</p></>}
    {changed && <p role="status" className="rounded-xl bg-secondary p-3 text-base">You have changes that are not saved yet. Tap Save bed settings to keep them.</p>}
    {missingPlants && <p role="alert">A saved plant is no longer available. Check your plan and save again before using this picture.</p>}
    {!estimate.validSize && <p>Choose a bed size and tap Save bed settings to make your picture.</p>}
    {estimate.validSize && strips.length === 0 && <p>Choose plants for this bed and save again.</p>}
    {drawable && <>
      <p className="font-semibold text-base">{feetAndInches(width)} wide × {feetAndInches(length)} long · {estimate.spotsComplete ? 'About' : 'At least'} {estimate.spotsTotal} planting spots</p>
      {mode !== 'details' && <TransformWrapper key={JSON.stringify(settings)} minScale={1} maxScale={8} wheel={{ step: 0.08 }} centerZoomedOut>
        {({ zoomIn, zoomOut, resetTransform }) => <>
          <div className={mode === 'scene' ? 'grid grid-cols-3 gap-2 shrink-0' : 'flex flex-wrap gap-2'}>
            <button className="scene-button gap-2" onClick={() => zoomIn()}><Picture name="zoomIn" />Zoom in</button>
            <button className="scene-button gap-2" onClick={() => zoomOut()}><Picture name="zoomOut" />Zoom out</button>
            <button aria-label="Show whole bed" className="scene-button gap-2" onClick={() => resetTransform()}><Picture name="wholeBed" />{mode === 'scene' ? 'Fit bed' : 'Show whole bed'}</button>
          </div>
          <div className={mode === 'scene' ? 'bed-scene-surface' : 'rounded-xl border border-border overflow-hidden bg-background'} data-testid="bed-diagram-surface">
            <TransformComponent wrapperStyle={{ width: '100%', height: mode === 'scene' ? '100%' : undefined, touchAction: 'none' }} contentStyle={{ width: '100%', height: mode === 'scene' ? '100%' : undefined }}>
              <svg role="img" aria-label={`Saved garden bed, ${settings.width} by ${settings.length} feet, ${estimate.spotsTotal} known planting spots`} viewBox={`${-margin} ${-margin} ${width + margin * 2} ${length + margin * 2}`} className="block w-full" style={{ height: mode === 'scene' ? '100%' : 'clamp(240px, 50vw, 480px)' }} preserveAspectRatio="xMidYMid meet">
                <title>Measured garden bed. Rulers start at the top-left corner. Dots mark plant centers; grid lines join rows and columns.</title>
                <g fill={foreground} fontSize={fontSize}>
                  <text x={width / 2} y={-margin * 0.78} textAnchor="middle">Across → · feet &amp; inches</text>
                  {bedRulerTicks(width).map((tick, i, ticks) => <g key={tick}>
                    <line x1={tick} x2={tick} y1={0} y2={-margin * 0.18} stroke={foreground} strokeWidth={fontSize / 15} />
                    <text x={tick} y={-margin * 0.35} textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}>{feetAndInches(tick).replace(' 0 in', '')}</text>
                  </g>)}
                  {bedRulerTicks(length).map(tick => <g key={tick}>
                    <line x1={0} x2={-margin * 0.12} y1={tick} y2={tick} stroke={foreground} strokeWidth={fontSize / 15} />
                    <text x={-margin * 0.2} y={tick} textAnchor="end" dominantBaseline="middle" transform={`rotate(-90 ${-margin * 0.2} ${tick})`}>{feetAndInches(tick).replace(' 0 in', '')}</text>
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
                      <rect x={strip.firstX - spacing / 2} y={strip.firstY - spacing / 2} width={strip.columns * spacing} height={strip.rows * spacing} fill={`url(#${id}-${strip.index})`} opacity={mode === 'layout' ? 0.3 : 1} />
                    </>}
                  </g>;
                })}
                <rect x={0} y={0} width={width} height={length} fill="none" stroke={foreground} strokeWidth={Math.min(width, length) / 200} />
                {layout.groups.map(group => {
                  const radius = Math.min(group.strip.spacing * 0.34, Math.min(width, length) * 0.035);
                  return <g key={group.strip.plant.id} aria-label={`${group.spots.length} marked spots for ${group.strip.plant.common_name || group.strip.plant.name}`}>
                    {group.spots.map(mark => <g key={`${mark.row}-${mark.column}`} data-testid="marked-spot">
                      <circle cx={mark.x} cy={mark.y} r={radius} fill={foreground} />
                      <text x={mark.x} y={mark.y} textAnchor="middle" dominantBaseline="central" fill={background} fontSize={radius * 1.3} fontWeight="bold">{group.strip.index + 1}</text>
                    </g>)}
                  </g>;
                })}
                {spot && mode !== 'layout' && <g data-testid="measured-spot" aria-label={`Strip ${active.index + 1}, row ${row}, column ${column}`}>
                  <path d={`M 0 ${spot.y} H ${spot.x} V 0`} fill="none" stroke={foreground} strokeWidth={Math.min(width, length) / 250} strokeDasharray={`${fontSize} ${fontSize / 2}`} />
                  <circle cx={spot.x} cy={spot.y} r={Math.min(active.spacing * 0.3, Math.min(width, length) * 0.04)} fill="none" stroke={foreground} strokeWidth={Math.min(width, length) / 150} />
                </g>}
              </svg>
            </TransformComponent>
          </div>
        </>}
      </TransformWrapper>}
      {mode === 'scene' ? <p>{layout.total > 0 ? `${layout.total} ${layout.total === 1 ? 'spot' : 'spots'} marked — tap My garden layout to see which plants go where.` : 'Tap Mark plant spots to choose where each plant goes.'}</p>
      : mode === 'layout' ? <>
        {layout.total === 0 ? <div className="rounded-xl bg-secondary p-4 space-y-3">
          <p className="text-base">No spots are marked yet. Mark the spots where you want to put plants. Then your layout appears here.</p>
          {onOpenTask && <button className="scene-button gap-2" onClick={() => onOpenTask('details')}><Picture name="details" />Mark plant spots</button>}
        </div> : <>
          <p role="status" className="font-semibold text-lg">{layout.total} {layout.total === 1 ? 'plant' : 'plants'} to put in your garden</p>
          <ol aria-label="Plants in my garden layout" className="space-y-3">{layout.groups.map(group => <li key={group.strip.plant.id} className="rounded-xl border border-border p-3 text-base leading-relaxed space-y-2">
            <p className="font-semibold">{group.strip.index + 1}. {group.strip.plant.common_name || group.strip.plant.name} — {group.spots.length} {group.spots.length === 1 ? 'spot' : 'spots'}</p>
            {group.spots.length === 0 ? <p>No spots marked for this plant yet.</p> : <details open={group.spots.length <= 12}>
              <summary className="min-h-11 flex items-center gap-2 cursor-pointer"><Picture name="open" />Where each one goes</summary>
              <ul className="space-y-1">{group.spots.map(mark => <li key={`${mark.row}-${mark.column}`}>Row {mark.row}, column {mark.column}: <strong>{feetAndInches(mark.x)}</strong> from the left edge, <strong>{feetAndInches(mark.y)}</strong> from the top edge</li>)}</ul>
            </details>}
          </li>)}</ol>
          {onOpenTask && <button className="scene-button gap-2" onClick={() => onOpenTask('details')}><Picture name="details" />Mark more spots</button>}
        </>}
        <p className="text-base leading-relaxed">Take this layout outside with a grown-up and a tape measure. Measure from the bed’s left edge and top edge, and put each plant where the two measurements meet.</p>
        <p>Measurements round to the nearest ⅛ inch. Tap Save bed settings to keep your layout. Check the packet’s spacing, sunlight, and plant neighbors together.</p>
      </> : <>
        <div aria-label="Choose a strip" className="flex flex-wrap gap-2">
          {strips.map(strip => <button key={strip.plant.id} className="scene-button gap-2" aria-pressed={active?.plant.id === strip.plant.id} onClick={() => select({ plantId: strip.plant.id, row: 1, column: 1 })}><Picture name="plants" />{strip.index + 1}. {strip.plant.common_name || strip.plant.name}</button>)}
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
              <p>Ask a grown-up to put a plant label where these two measurements meet.</p>
            </div> : <p role="alert">Choose a whole row and column number within the ranges above.</p>}
            <div className="flex flex-wrap gap-2">
              <button className="scene-button scene-primary gap-2" disabled={!spot || (!marked && full)} onClick={() => setMarks(toggleMark(layout.marks, active.plant.id, row, column))}><Picture name={marked ? 'clear' : 'details'} />{marked ? 'Remove this mark' : 'Mark this spot'}</button>
              <button className="scene-button gap-2" disabled={!canMarkWholeStrip(layout.marks, active) || activeMarks === active.spots} onClick={() => setMarks(markWholeStrip(layout.marks, active))}><Picture name="add" />Mark every spot for this plant</button>
              <button className="scene-button gap-2" disabled={activeMarks === 0} onClick={() => setMarks({ ...layout.marks, [active.plant.id]: [] })}><Picture name="clear" />Clear this plant’s marks</button>
            </div>
            <p role="status" className="font-semibold">{activeMarks} of {active.spots} spots marked for this plant.</p>
            {full && <p role="alert">You have marked {MAX_BED_MARKS} spots, the most one layout can hold. Remove a mark to add another.</p>}
            {onOpenTask && <button className="scene-button gap-2" onClick={() => onOpenTask('layout')}><Picture name="layout" />See my garden layout</button>}
          </>}
        </article>}
        <details><summary className="min-h-11 flex items-center gap-2 cursor-pointer"><Picture name="open" />All rows and columns</summary>
          <ol className="space-y-3">{strips.map(strip => <li key={strip.plant.id} className="rounded-xl border border-border p-3 text-base leading-relaxed">
            <p className="font-semibold">{strip.index + 1}. {strip.plant.common_name || strip.plant.name}</p>
            {strip.spots > 0 ? <><p>{strip.columns} columns × {strip.rows} rows · {strip.spots} spots</p>
              <p>First column: {feetAndInches(strip.firstX)} from the bed’s left edge. First row: {feetAndInches(strip.firstY)} from the top.</p>
              <p>Add {feetAndInches(strip.spacing)} for each next column or row.</p></> : <p>{strip.spots === null ? 'Check spacing and save again.' : 'No spots fit at this spacing.'}</p>}
          </li>)}</ol>
        </details>
        <p>Measurements round to the nearest ⅛ inch. The grid uses your saved spacing and equal plant strips. It does not add paths. Marking a spot does not change your bed size or spacing. Tap Save bed settings to keep your marks.</p>
        <p className="text-base leading-relaxed">Use a tape measure with a grown-up. Check the packet’s plant and row spacing, sunlight, and room to reach your plants. This simple layout does not check plant neighbors. Trees and fungi need a separate grown-up layout.</p>
      </>}
    </>}
  </section>;
}
