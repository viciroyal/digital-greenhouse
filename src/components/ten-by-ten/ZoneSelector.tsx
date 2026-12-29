import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { STATE_HARDINESS_ZONES, US_STATES } from '@/data/stateHardinessZones';
import FindMyStateButton from '@/components/FindMyStateButton';
import { LAST_FROST_BY_ZONE, FIRST_FROST_BY_ZONE } from '@/lib/frostDates';

interface ZoneSelectorProps {
  selectedState: string | null;
  onStateChange: (state: string | null) => void;
}

const ZoneSelector = ({ selectedState, onStateChange }: ZoneSelectorProps) => {
  const zoneInfo = selectedState ? STATE_HARDINESS_ZONES[selectedState] : null;
  const lastFrost = zoneInfo ? LAST_FROST_BY_ZONE[zoneInfo.zone] : null;
  const firstFrost = zoneInfo ? FIRST_FROST_BY_ZONE[zoneInfo.zone] : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="mb-10"
    >
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-4 h-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
        <h2 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))' }}>
          Your Growing Zone
        </h2>
      </div>

      <p className="mb-2 text-base">Ask a grown-up to help.</p>
      <FindMyStateButton className="mb-3" onFound={found => onStateChange(found.state)} />

      <select
        value={selectedState ?? ''}
        onChange={(e) => onStateChange(e.target.value || null)}
        className="w-full text-sm font-body px-4 py-3 rounded-xl appearance-none cursor-pointer"
        style={{
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          color: selectedState ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
        }}
      >
        <option value="">Select your state…</option>
        {US_STATES.map((state) => {
          const info = STATE_HARDINESS_ZONES[state];
          return (
            <option key={state} value={state}>
              {info.abbr} — {state} ({info.label})
            </option>
          );
        })}
      </select>

      {zoneInfo && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 rounded-xl px-4 py-3 grid grid-cols-3 gap-2"
          style={{
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
          }}
        >
          <div className="text-center">
            <span className="text-sm font-body uppercase tracking-wider block" style={{ color: 'hsl(var(--muted-foreground))' }}>
              Zone
            </span>
            <span className="text-lg font-bold font-body" style={{ color: 'hsl(var(--foreground))' }}>
              {zoneInfo.subZone}
            </span>
          </div>
          {lastFrost && (
            <div className="text-center">
              <span className="text-sm font-body uppercase tracking-wider block" style={{ color: 'hsl(var(--muted-foreground))' }}>
                Last Frost
              </span>
              <span className="text-sm font-body font-semibold" style={{ color: 'hsl(var(--muted-foreground))' }}>
                {lastFrost.label}
              </span>
            </div>
          )}
          {firstFrost && (
            <div className="text-center">
              <span className="text-sm font-body uppercase tracking-wider block" style={{ color: 'hsl(var(--muted-foreground))' }}>
                First Frost
              </span>
              <span className="text-sm font-body font-semibold" style={{ color: 'hsl(var(--muted-foreground))' }}>
                {firstFrost.label}
              </span>
            </div>
          )}
        </motion.div>
      )}
    </motion.section>
  );
};

export default ZoneSelector;
