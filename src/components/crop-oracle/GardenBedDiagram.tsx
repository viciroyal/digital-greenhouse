import { useId } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { buildBedDiagram } from './bedDiagram';
import { type BedPlant, type BedSettings } from './bedEstimate';

export default function GardenBedDiagram({ settings, plants, changed = false, missingPlants = false, mode = 'full' }: {
  settings: BedSettings; plants: BedPlant[]; changed?: boolean; missingPlants?: boolean; mode?: 'full' | 'scene' | 'details';
}) {
  const id = useId().replace(/:/g, '');
  const { width, length, strips, estimate } = buildBedDiagram(settings, plants);
  const colors = ['hsl(var(--primary))', 'hsl(var(--foreground))', 'hsl(var(--foreground))'];
  const drawable = estimate.validSize && strips.length > 0 && !missingPlants;
  return <section aria-label="My saved bed diagram" className={mode === 'scene' ? 'bed-scene' : 'my-4 rounded-2xl border border-border bg-card p-4 text-foreground space-y-4'}>
    {mode !== 'scene' && <><h3 className="text-xl sm:text-2xl font-bubble">Where my plants go</h3>
    <p className="text-base leading-relaxed">This is your last saved bed. Look down from above. Each numbered strip holds one plant type. Each dot is one planting spot.</p></>}
    {changed && <p role="status" className="rounded-xl bg-secondary p-3 text-base">You have new changes. Tap Save bed settings to update this picture.</p>}
    {missingPlants && <p role="alert">A saved plant is no longer available. Check your plan and save again before using this picture.</p>}
    {!estimate.validSize && <p>Choose a bed size and tap Save bed settings to make your picture.</p>}
    {estimate.validSize && strips.length === 0 && <p>Choose plants for this bed and save again.</p>}
    {drawable && <>
      <p className="font-semibold text-base">{settings.width} feet wide × {settings.length} feet long · {estimate.spotsComplete ? 'About' : 'At least'} {estimate.spotsTotal} planting spots</p>
      {mode !== 'details' && <TransformWrapper key={JSON.stringify(settings)} minScale={1} maxScale={8} wheel={{ step: 0.08 }} centerZoomedOut>
        {({ zoomIn, zoomOut, resetTransform }) => <>
          <div className={mode === 'scene' ? 'grid grid-cols-3 gap-2 shrink-0' : 'flex flex-wrap gap-2'}>
            <button className="min-h-11 rounded-xl border border-border px-4" onClick={() => zoomIn()}>Zoom in</button>
            <button className="min-h-11 rounded-xl border border-border px-4" onClick={() => zoomOut()}>Zoom out</button>
            <button aria-label="Show whole bed" className="min-h-11 rounded-xl border border-border px-4" onClick={() => resetTransform()}>{mode === 'scene' ? 'Fit bed' : 'Show whole bed'}</button>
          </div>
          <div className={mode === 'scene' ? 'bed-scene-surface' : 'rounded-xl border border-border overflow-hidden bg-background'} data-testid="bed-diagram-surface">
            <TransformComponent wrapperStyle={{ width: '100%', height: mode === 'scene' ? '100%' : undefined, touchAction: 'none' }} contentStyle={{ width: '100%', height: mode === 'scene' ? '100%' : undefined }}>
              <svg role="img" aria-label={`Saved garden bed, ${settings.width} by ${settings.length} feet, ${estimate.spotsTotal} known planting spots`} viewBox={`0 0 ${width} ${length}`} className="block w-full" style={{ height: mode === 'scene' ? '100%' : 'clamp(240px, 50vw, 480px)' }} preserveAspectRatio="xMidYMid meet">
                <title>Numbered strips match the plant list below. Dots show planting spots at the saved spacing.</title>
                {strips.map(strip => {
                  const spacing = strip.spacing || 1;
                  const radius = Math.min(spacing * 0.16, Math.min(width, length) * 0.025);
                  const color = colors[strip.index % colors.length];
                  return <g key={strip.plant.id}>
                    <rect x={strip.x} y={0} width={strip.width} height={length} fill={color} fillOpacity={0.08} stroke="hsl(var(--border))" strokeWidth={width / 300} />
                    <text x={strip.x + strip.width / 2} y={Math.min(length * 0.06, 4)} textAnchor="middle" dominantBaseline="middle" fill="hsl(var(--foreground))" fontSize={Math.min(strip.width * 0.22, length * 0.05, 5)}>{strip.index + 1}</text>
                    {strip.spots !== null && strip.spots > 0 && <>
                      <defs><pattern id={`${id}-${strip.index}`} x={strip.firstX - spacing / 2} y={strip.firstY - spacing / 2} width={spacing} height={spacing} patternUnits="userSpaceOnUse"><circle cx={spacing / 2} cy={spacing / 2} r={radius} fill={color} /></pattern></defs>
                      <rect x={strip.firstX - spacing / 2} y={strip.firstY - spacing / 2} width={strip.columns * spacing} height={strip.rows * spacing} fill={`url(#${id}-${strip.index})`} />
                    </>}
                  </g>;
                })}
              </svg>
            </TransformComponent>
          </div>
        </>}
      </TransformWrapper>}
      {mode === 'scene' ? <p className="text-sm text-muted-foreground">Each dot is one planting spot.</p> : <><p className="text-sm">Use the buttons, scroll over the picture, or pinch to look closer. Drag to move the picture.</p>
      <ol className="space-y-3">
        {strips.map(strip => <li key={strip.plant.id} className="rounded-xl border border-border p-3 text-base leading-relaxed">
          <p className="font-semibold">{strip.index + 1}. {strip.plant.common_name || strip.plant.name}</p>
          {strip.spots === null ? <p>Check this plant’s spacing with a grown-up and save again. Its planting spots are not shown yet.</p> : strip.spots === 0 ? <p>No plants fit in this strip at the saved spacing. Choose fewer plant types or a bigger bed, then save.</p> : <>
            <p>{strip.spots} spots · {strip.columns} across × {strip.rows} along the bed</p>
            <p>Keep {strip.spacing} inches between spots, across and along the bed.</p>
            <details><summary className="min-h-11 flex items-center cursor-pointer">Measure the first spot with a grown-up</summary><p>Measure {Number((strip.firstX - strip.x).toFixed(2))} inches from this strip’s left edge and {Number(strip.firstY.toFixed(2))} inches from the top of the bed. Put your first label there, then measure {strip.spacing} inches to the next spot.</p></details>
          </>}
        </li>)}
      </ol>
      <p className="text-base leading-relaxed">Ask a grown-up to mark the spots with plant labels before planting. Check the packet’s plant and row spacing, sunlight, and room to reach your plants. This simple layout does not check plant neighbors or paths. Trees and fungi need a separate grown-up layout.</p></>}
    </>}
  </section>;
}