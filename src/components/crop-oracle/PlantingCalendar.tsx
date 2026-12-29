import { useState, useMemo } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import { OpenCloseButton, PictureLine } from '@/components/layout/toolParts';
import { MasterCrop } from '@/hooks/useMasterCrops';
import { getZoneAwarePlantingWindows, cropFitsPlantingMonth, MONTH_NAMES, SEASON_TO_MONTHS } from '@/lib/frostDates';
import { harvestDuration, howToStart } from './gardenPlainWords';

interface PlantingCalendarProps {
  crops: (MasterCrop | null)[];
  labels: string[];
  zoneColor: string;
  hardinessZone: number | null;
  /** The month the family chose to plant, 1–12. */
  plantingMonth?: number | null;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PlantingCalendar = ({ crops, labels, zoneColor, hardinessZone, plantingMonth = null }: PlantingCalendarProps) => {
  const [open, setOpen] = useState(true);

  const rows = useMemo(() => {
    return crops
      .map((crop, i) => {
        if (!crop) return null;
        const seasons = crop.planting_season || [];
        const plantMonths = new Set<number>();
        for (const s of seasons) {
          const mapped = SEASON_TO_MONTHS[s.toLowerCase()];
          if (mapped) mapped.forEach(m => plantMonths.add(m));
        }
        // Harvest window: planting months + harvest_days
        const harvestMonths = new Set<number>();
        if (crop.harvest_days) {
          const harvestOffset = Math.round(crop.harvest_days / 30);
          for (const pm of plantMonths) {
            harvestMonths.add((pm + harvestOffset) % 12);
          }
        }
        // Seed-start months (transplants start ~4-6 weeks before planting)
        const seedStartMonths = new Set<number>();
        const propMethod = crop.propagation_method || 'both';
        if (propMethod === 'transplant' || propMethod === 'both') {
          for (const pm of plantMonths) {
            seedStartMonths.add((pm - 1 + 12) % 12); // ~4 weeks before
          }
        }
        return {
          name: crop.common_name || crop.name,
          label: labels[i],
          plantMonths,
          harvestMonths,
          seedStartMonths,
          harvestDays: crop.harvest_days,
          seasons,
          propagation: propMethod,
          sourcePropagation: crop.propagation_method,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);
  }, [crops, labels]);

  const currentMonth = new Date().getMonth();

  const cell = 'flex min-h-11 items-center justify-center rounded-sm border text-sm';
  const marks = [['🏠', 'Start seeds indoors'], ['🌰', 'Plant seeds outside'], ['🌱', 'Move small plants outside'], ['🌾', 'May be ready to pick']];

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 text-base leading-relaxed text-foreground">
      <OpenCloseButton open={open} name="the planting times" onClick={() => setOpen(!open)} />
      {hardinessZone && <PictureLine picture="details">Your growing zone is {hardinessZone}.</PictureLine>}
      {plantingMonth && <PictureLine picture="calendar">You chose to plant in {MONTH_NAMES[plantingMonth - 1]}.</PictureLine>}
      {open && <div className="space-y-3">
        <p>These times are estimates. They do not say it is safe to plant today. Plants may be ready sooner or later.</p>
        {rows.map(row => (
          <article key={row.name} className="space-y-2 rounded-xl border border-border p-3">
            <h4 className="flex items-center gap-2 text-lg font-semibold"><Picture name="plants" />{row.name}</h4>
            <PictureLine picture="calendar"><strong>{hardinessZone ? 'When to plant (estimate): ' : 'Planting seasons: '}</strong>{row.seasons.length ? (hardinessZone ? getZoneAwarePlantingWindows(row.seasons, hardinessZone).map(w => `${w.season}: ${w.window}`).join(' · ') : row.seasons.join(', ')) : 'Not listed. Check the seed packet.'}</PictureLine>
            {plantingMonth && row.seasons.length > 0 && <PictureLine picture="details">{cropFitsPlantingMonth(row.seasons, plantingMonth, hardinessZone) ? `${MONTH_NAMES[plantingMonth - 1]} fits its planting time.` : `${MONTH_NAMES[plantingMonth - 1]} is outside its planting time. Ask a grown-up when to plant it.`}</PictureLine>}
            <PictureLine picture="propagation"><strong>How to start: </strong>{howToStart(row.sourcePropagation)}</PictureLine>
            <PictureLine picture="harvest"><strong>When it may be ready: </strong>{harvestDuration(row.harvestDays)}</PictureLine>
          </article>
        ))}
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 py-2 font-semibold"><Picture name="grownup" />For grown-ups: month chart</summary>
          <p className="mb-2">This chart uses general season estimates. It does not use local frost dates or a weather forecast. Scroll sideways to see every month.</p>
          <div className="overflow-x-auto"><div className="min-w-[900px]">
            <div className="grid gap-px pb-1 pt-2" style={{ gridTemplateColumns: '180px repeat(12, minmax(54px, 1fr))' }}>
              <span>Plant</span>
              {MONTHS.map((m, i) => <span key={m} className={`text-center ${i === currentMonth ? 'font-bold underline' : ''}`}>{m}</span>)}
            </div>
            {rows.map((row, ri) => (
              <div key={ri} className="grid gap-px py-0.5" style={{ gridTemplateColumns: '180px repeat(12, minmax(54px, 1fr))' }}>
                <div className="pr-1">
                  <p className="font-semibold">{row.name}</p>
                  <p>{row.harvestDays ? harvestDuration(row.harvestDays) : 'Timing not listed'}</p>
                  <p>{row.propagation === 'direct_sow' ? 'Seeds outside' : row.propagation === 'transplant' ? 'Small plants outside' : 'Check seed packet'}</p>
                </div>
                {MONTHS.map((_, mi) => {
                  const isPlant = row.plantMonths.has(mi);
                  const isHarvest = row.harvestMonths.has(mi);
                  const isSeedStart = row.seedStartMonths.has(mi) && !isPlant;
                  return (
                    <div key={mi} className={`${cell} ${isHarvest || isSeedStart || isPlant ? 'bg-secondary' : ''} ${mi === currentMonth ? 'border-primary' : 'border-transparent'}`}>
                      {isHarvest ? '🌾' : isSeedStart ? '🏠' : isPlant ? (row.propagation === 'direct_sow' ? '🌰' : row.propagation === 'transplant' ? '🌱' : '●') : null}
                    </div>
                  );
                })}
              </div>
            ))}
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-2">
              {marks.map(([mark, words]) => <li key={words} className="flex items-center gap-1"><span aria-hidden="true">{mark}</span>{words}</li>)}
              <li className="flex items-center gap-1"><span aria-hidden="true">●</span>Check the seed packet for how to start</li>
              <li className="flex items-center gap-1"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm border border-primary" />This month</li>
            </ul>
          </div></div>
        </details>
      </div>}
    </div>
  );
};

export default PlantingCalendar;
