import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Calendar } from 'lucide-react';
import { MasterCrop } from '@/hooks/useMasterCrops';
import { getZoneAwarePlantingWindows } from '@/lib/frostDates';
import { harvestDuration, howToStart } from './gardenPlainWords';

interface PlantingCalendarProps {
  crops: (MasterCrop | null)[];
  labels: string[];
  zoneColor: string;
  hardinessZone: number | null;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const SEASON_TO_MONTHS: Record<string, number[]> = {
  spring: [2, 3, 4],       // Mar, Apr, May
  'early spring': [1, 2],  // Feb, Mar
  'late spring': [3, 4],   // Apr, May
  summer: [5, 6, 7],       // Jun, Jul, Aug
  'early summer': [5, 6],  // Jun, Jul
  'late summer': [7, 8],   // Aug, Sep
  fall: [8, 9, 10],        // Sep, Oct, Nov
  'early fall': [8, 9],    // Sep, Oct
  winter: [11, 0, 1],      // Dec, Jan, Feb
  'year-round': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

const PlantingCalendar = ({ crops, labels, zoneColor, hardinessZone }: PlantingCalendarProps) => {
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

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open} className="w-full min-h-14 px-4 py-3 flex items-center gap-2 text-left"
      >
        <Calendar className="w-4 h-4" style={{ color: 'hsl(var(--foreground))' }} />
        <span className="text-base font-body tracking-wider" style={{ color: 'hsl(var(--foreground))' }}>
          When to plant
        </span>
        {hardinessZone && (
          <span className="text-sm font-body px-1.5 py-0.5 rounded" style={{
            background: 'hsl(var(--card))',
            color: 'hsl(var(--muted-foreground))',
          }}>
            ZONE {hardinessZone}
          </span>
        )}
        <ChevronDown
          className="w-3 h-3 ml-auto transition-transform"
          style={{
            color: 'hsl(var(--muted-foreground))',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3" style={{ borderTop: '1px solid hsl(var(--border))' }}>
              <p className="text-base py-3 text-foreground">These are estimates, not a promise that it is safe to plant today. Ask a grown-up to check the seed packet and local weather. Plants may be ready sooner or later.</p>
              <div className="space-y-3">
                {rows.map(row => (
                  <article key={row.name} className="rounded-xl border border-border p-3 text-foreground">
                    <h4 className="font-semibold text-base">{row.name}</h4>
                    <p className="text-base mt-1">{hardinessZone ? 'When to plant (estimated):' : 'Planting seasons:'} {row.seasons.length ? (hardinessZone ? getZoneAwarePlantingWindows(row.seasons, hardinessZone).map(w => `${w.season}: ${w.window}`).join(' · ') : row.seasons.join(', ')) : 'Not listed — check the seed packet.'}</p>
                    <p className="text-base mt-2"><strong>How to start: </strong>{howToStart(row.sourcePropagation)}</p>
                    <p className="text-base mt-2"><strong>When it may be ready: </strong>{harvestDuration(row.harvestDays)}</p>
                  </article>
                ))}
              </div>
              <details className="mt-4">
                <summary className="min-h-11 py-3 cursor-pointer font-semibold text-foreground">For grown-ups — estimated calendar</summary>
                <p className="text-sm text-foreground mb-2">This chart uses general season estimates, not local frost dates or a forecast. Its indoor starting times are not plant-specific instructions. Scroll sideways to see every month.</p>
                <div className="overflow-x-auto"><div className="min-w-[900px]">
              {/* Month header row */}
              <div className="grid gap-px pt-2 pb-1" style={{ gridTemplateColumns: '180px repeat(12, minmax(54px, 1fr))' }}>
                <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>Plant</span>
                {MONTHS.map((m, i) => (
                  <span
                    key={m}
                    className="text-sm font-body text-center"
                    style={{
                      color: i === currentMonth ? zoneColor : 'hsl(var(--muted-foreground))',
                      fontWeight: i === currentMonth ? 'bold' : 'normal',
                    }}
                  >
                    {m}
                  </span>
                ))}
              </div>

              {/* Crop rows */}
              {rows.map((row, ri) => (
                <div
                  key={ri}
                  className="grid gap-px py-0.5"
                  style={{ gridTemplateColumns: '180px repeat(12, minmax(54px, 1fr))' }}
                >
                  <div className="flex flex-col pr-1">
                    <span className="text-sm font-body truncate" style={{ color: 'hsl(var(--muted-foreground))' }}>
                      {row.name}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                        {row.harvestDays ? harvestDuration(row.harvestDays) : 'Timing not listed'}
                      </span>
                      <span className="text-sm font-body px-1 rounded" style={{
                        background: row.propagation === 'direct_sow' ? 'hsl(var(--card))'
                          : row.propagation === 'transplant' ? 'hsl(var(--card))'
                          : 'hsl(var(--card))',
                        color: row.propagation === 'direct_sow' ? 'hsl(var(--muted-foreground))'
                          : row.propagation === 'transplant' ? 'hsl(var(--muted-foreground))'
                          : 'hsl(var(--muted-foreground))',
                      }}>
                        {row.propagation === 'direct_sow' ? 'Seeds outside' : row.propagation === 'transplant' ? 'Small plants outside' : 'Check seed packet'}
                      </span>
                    </div>
                  </div>
                  {MONTHS.map((_, mi) => {
                    const isPlant = row.plantMonths.has(mi);
                    const isHarvest = row.harvestMonths.has(mi);
                    const isSeedStart = row.seedStartMonths.has(mi) && !isPlant;
                    const isCurrent = mi === currentMonth;
                    return (
                      <div
                        key={mi}
                        className="flex items-center justify-center min-h-11 rounded-sm"
                        style={{
                          background: isHarvest
                            ? 'hsl(var(--secondary) / 0.2)'
                            : isSeedStart
                              ? 'hsl(var(--secondary) / 0.15)'
                              : isPlant
                                ? `${zoneColor}15`
                                : isCurrent
                                  ? 'hsl(var(--card))'
                                  : 'transparent',
                          border: isCurrent ? `1px solid ${zoneColor}30` : '1px solid transparent',
                        }}
                      >
                        {isHarvest ? (
                          <span className="text-sm">🌾</span>
                        ) : isSeedStart ? (
                          <span className="text-sm">🏠</span>
                        ) : isPlant ? (
                          <span className="text-sm">{row.propagation === 'direct_sow' ? '🌰' : row.propagation === 'transplant' ? '🌱' : '●'}</span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}

              {/* Legend */}
              <div className="flex items-center gap-3 mt-2 pt-2 flex-wrap" style={{ borderTop: '1px solid hsl(var(--border))' }}>
                <div className="flex items-center gap-1">
                  <span className="text-sm">🏠</span>
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>Start seeds indoors</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm">🌰</span>
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>Plant seeds outside</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm">🌱</span>
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>Move small plants outside</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm">🌾</span>
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>May be ready to pick</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-sm" style={{ border: `1px solid ${zoneColor}30`, background: 'hsl(var(--card))' }} />
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>This month</span>
                </div>
              </div>
                </div></div>
              </details>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlantingCalendar;
