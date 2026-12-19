import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ChevronDown, ChevronRight, Beaker, FlaskConical, CalendarDays } from 'lucide-react';
import JadamCalendar from './JadamCalendar';
import {
  JADAM_PROTOCOLS, getProtocolsForZone, ZONE_LABELS,
  type JadamProtocol, type JadamRecipeVariant,
} from '@/data/jadamProtocols';

interface JadamPanelProps {
  frequencyHz: number;
  zoneColor: string;
  zoneName: string;
  environment: string;
}

/* ─── Zone-Mapped View ─── */
const ZoneMappedView = ({ frequencyHz, zoneColor, environment }: { frequencyHz: number; zoneColor: string; environment: string }) => {
  const mapped = useMemo(() => getProtocolsForZone(frequencyHz), [frequencyHz]);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  if (mapped.length === 0) {
    return (
      <p className="text-sm font-body text-center py-4" style={{ color: 'hsl(var(--muted-foreground))' }}>
        No JADAM protocols mapped to this zone yet.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
        {mapped.length} JADAM RECIPE{mapped.length > 1 ? 'S' : ''} FOR THIS ZONE
      </p>
      {mapped.map(({ protocol, variant }, i) => {
        const isOpen = expandedIdx === i;
        return (
          <div
            key={`${protocol.id}-${i}`}
            className="rounded-lg overflow-hidden"
            style={{
              background: isOpen ? `${protocol.color}08` : 'hsl(var(--card))',
              border: `1px solid ${isOpen ? `${protocol.color}30` : 'hsl(var(--border))'}`,
            }}
          >
            <button
              onClick={() => setExpandedIdx(isOpen ? null : i)}
              className="w-full px-3 py-2 flex items-center gap-2 text-left"
            >
              <span className="text-sm">{protocol.emoji}</span>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-body font-bold" style={{ color: protocol.color }}>
                  {protocol.id}
                </span>
                <span className="text-sm font-body ml-1.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  {variant.name}
                </span>
              </div>
              <span className="text-sm font-body px-1.5 py-0.5 rounded" style={{
                background: `${zoneColor}15`, color: zoneColor,
              }}>
                {variant.primaryFunction.split(' — ')[0]}
              </span>
              <ChevronRight
                className="w-3 h-3 transition-transform"
                style={{
                  color: 'hsl(var(--muted-foreground))',
                  transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                }}
              />
            </button>
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <RecipeDetail variant={variant} protocol={protocol} zoneColor={zoneColor} environment={environment} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

/* ─── Full Reference View ─── */
const FullReferenceView = ({ zoneColor, environment }: { zoneColor: string; environment: string }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedVariant, setExpandedVariant] = useState<number | null>(null);

  return (
    <div className="space-y-2">
      {JADAM_PROTOCOLS.map(protocol => {
        const isOpen = expandedId === protocol.id;
        return (
          <div
            key={protocol.id}
            className="rounded-lg overflow-hidden"
            style={{
              background: isOpen ? `${protocol.color}06` : 'hsl(var(--card))',
              border: `1px solid ${isOpen ? `${protocol.color}25` : 'hsl(var(--border))'}`,
            }}
          >
            <button
              onClick={() => { setExpandedId(isOpen ? null : protocol.id); setExpandedVariant(null); }}
              className="w-full px-3 py-2.5 flex items-center gap-2 text-left"
            >
              <span className="text-base">{protocol.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-body font-bold" style={{ color: protocol.color }}>
                    {protocol.name}
                  </span>
                  <span className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    {protocol.fullName}
                  </span>
                </div>
                <p className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  {protocol.koreanName} · {protocol.variants.length} variant{protocol.variants.length > 1 ? 's' : ''}
                </p>
              </div>
              <ChevronDown
                className="w-3.5 h-3.5 transition-transform"
                style={{
                  color: 'hsl(var(--muted-foreground))',
                  transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              />
            </button>
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 space-y-2" style={{ borderTop: `1px solid ${protocol.color}15` }}>
                    {/* Description & Science */}
                    <p className="text-sm font-body leading-relaxed pt-2" style={{ color: 'hsl(var(--muted-foreground))' }}>
                      {protocol.description}
                    </p>
                    <div
                      className="rounded-lg px-2.5 py-2"
                      style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                    >
                      <span className="text-sm font-body tracking-wider block mb-1" style={{ color: protocol.color }}>
                        SCIENCE BASIS
                      </span>
                      <p className="text-sm font-body leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))' }}>
                        {protocol.scienceBasis}
                      </p>
                    </div>

                    {/* Variants */}
                    {protocol.variants.map((variant, vi) => {
                      const vOpen = expandedVariant === vi;
                      return (
                        <div
                          key={vi}
                          className="rounded-lg overflow-hidden"
                          style={{
                            background: vOpen ? `${protocol.color}08` : 'hsl(var(--card))',
                            border: `1px solid ${vOpen ? `${protocol.color}20` : 'hsl(var(--border))'}`,
                          }}
                        >
                          <button
                            onClick={() => setExpandedVariant(vOpen ? null : vi)}
                            className="w-full px-2.5 py-2 flex items-center gap-2 text-left"
                          >
                            <span className="text-sm font-body font-bold flex-1" style={{ color: vOpen ? protocol.color : 'hsl(var(--foreground))' }}>
                              {variant.name}
                            </span>
                            {/* Zone pills */}
                            <div className="flex gap-0.5">
                              {variant.frequencyAffinity.map(hz => (
                                <span
                                  key={hz}
                                  className="w-2 h-2 rounded-full"
                                  style={{ background: ZONE_LABELS[hz]?.color || '#888' }}
                                  title={`${ZONE_LABELS[hz]?.name || hz}Hz`}
                                />
                              ))}
                            </div>
                            <ChevronRight
                              className="w-2.5 h-2.5 transition-transform"
                              style={{ color: 'hsl(var(--muted-foreground))', transform: vOpen ? 'rotate(90deg)' : '' }}
                            />
                          </button>
                          <AnimatePresence>
                            {vOpen && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: 'auto' }}
                                exit={{ height: 0 }}
                                className="overflow-hidden"
                              >
                                <RecipeDetail variant={variant} protocol={protocol} zoneColor={zoneColor} environment={environment} />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}

                    {/* Safety Notes */}
                    {protocol.safetyNotes.length > 0 && (
                      <div
                        className="rounded-lg px-2.5 py-2"
                        style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <AlertTriangle className="w-3 h-3" style={{ color: 'hsl(var(--destructive))' }} />
                          <span className="text-sm font-body tracking-wider" style={{ color: 'hsl(var(--destructive))' }}>
                            SAFETY
                          </span>
                        </div>
                        {protocol.safetyNotes.map((note, ni) => (
                          <p key={ni} className="text-sm font-body leading-relaxed" style={{ color: 'hsl(var(--foreground))' }}>
                            • {note}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

/* ─── Recipe Detail (shared) ─── */
const RecipeDetail = ({ variant, protocol, zoneColor, environment }: {
  variant: JadamRecipeVariant;
  protocol: JadamProtocol;
  zoneColor: string;
  environment: string;
}) => {
  const isPot = environment === 'pot';
  // Pot scaling: reduce batch sizes to ~1/30th (1-gallon container equivalent)
  const scaleFactor = isPot ? 1 / 30 : 1;
  const scaleLabel = isPot ? '🪴 SCALED FOR 1-GAL CONTAINER' : '🌱 FULL BATCH (30-GAL)';

  const scaleQuantity = (qty: string): string => {
    if (!isPot) return qty;
    // Parse numeric values from quantity strings
    const match = qty.match(/^([\d.]+)\s*(.*)$/);
    if (!match) return qty;
    const num = parseFloat(match[1]);
    const unit = match[2];
    const scaled = num * scaleFactor;
    // Convert units for small quantities
    if (unit.includes('gallon')) {
      const quarts = scaled * 4;
      if (quarts < 1) return `${(quarts * 4).toFixed(1)} tbsp`;
      return `${quarts.toFixed(1)} qt`;
    }
    if (unit.includes('lb')) {
      const oz = scaled * 16;
      if (oz < 1) return `${(oz * 28.35).toFixed(0)}g`;
      return `${oz.toFixed(1)} oz`;
    }
    if (unit.includes('kg')) {
      const oz = scaled * 35.274;
      return `${oz.toFixed(1)} oz`;
    }
    if (unit.includes('liter')) {
      const ml = scaled * 1000;
      if (ml < 100) return `${ml.toFixed(0)} ml`;
      return `${(scaled).toFixed(2)} L`;
    }
    if (unit.includes('cup') || unit.includes('quart')) {
      const tbsp = scaled * (unit.includes('quart') ? 64 : 16);
      if (tbsp < 1) return `${(tbsp * 3).toFixed(1)} tsp`;
      return `${tbsp.toFixed(1)} tbsp`;
    }
    if (scaled < 0.1) return `${(scaled * 1000).toFixed(0)}mg`;
    return `${scaled.toFixed(2)} ${unit}`;
  };

  return (
  <div className="px-3 pb-3 space-y-2" style={{ borderTop: `1px solid ${protocol.color}10` }}>
    {/* Scale indicator */}
    {isPot && (
      <div className="rounded px-2 py-1 mt-2" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
        <span className="text-sm font-body tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {scaleLabel}
        </span>
      </div>
    )}
    {/* Function */}
    <div className={isPot ? '' : 'pt-2'}>
      <span className="text-sm font-body tracking-wider" style={{ color: protocol.color }}>
        PRIMARY FUNCTION
      </span>
      <p className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
        {variant.primaryFunction}
      </p>
    </div>

    {/* Ingredients */}
    <div>
      <span className="text-sm font-body tracking-wider block mb-1" style={{ color: protocol.color }}>
        INGREDIENTS
      </span>
      {variant.ingredients.map((ing, ii) => (
        <div
          key={ii}
          className="flex items-center gap-2 py-1 px-2 rounded"
          style={{ background: ii % 2 === 0 ? 'hsl(var(--card))' : 'transparent' }}
        >
          <span className="text-sm font-body flex-1" style={{ color: 'hsl(var(--muted-foreground))' }}>
            {ing.name}
          </span>
          <span className="text-sm font-body font-bold" style={{ color: protocol.color }}>
            {scaleQuantity(ing.quantity)}
          </span>
        </div>
      ))}
      {variant.ingredients.some(i => i.note) && (
        <div className="mt-1 space-y-0.5">
          {variant.ingredients.filter(i => i.note).map((ing, ni) => (
            <p key={ni} className="text-sm font-body italic" style={{ color: 'hsl(var(--muted-foreground))' }}>
              ↳ {ing.name}: {ing.note}
            </p>
          ))}
        </div>
      )}
    </div>

    {/* Stats */}
    <div className="grid grid-cols-3 gap-1.5">
      <StatPill label="RATIO" value={variant.ratio} color={protocol.color} />
      <StatPill
        label="FERMENT"
        value={
          typeof variant.fermentationDays === 'number'
            ? variant.fermentationDays === 0 ? 'Immediate' : `${variant.fermentationDays}d`
            : `${variant.fermentationDays[0]}–${variant.fermentationDays[1]}d`
        }
        color={protocol.color}
      />
      <StatPill
        label="METHOD"
        value={variant.applicationMethod === 'both' ? 'Foliar + Drench' : variant.applicationMethod === 'foliar' ? 'Foliar Spray' : 'Soil Drench'}
        color={protocol.color}
      />
    </div>

    {/* Application rate */}
    <div className="rounded-lg px-2.5 py-1.5" style={{ background: `${protocol.color}08`, border: `1px solid ${protocol.color}15` }}>
      <span className="text-sm font-body tracking-wider" style={{ color: protocol.color }}>APPLICATION RATE</span>
      <p className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>{variant.applicationRate}</p>
    </div>

    {/* Notes */}
    {variant.notes && (
      <p className="text-sm font-body leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))' }}>
        💡 {variant.notes}
      </p>
    )}

    {/* Zone affinity pills */}
    <div className="flex items-center gap-1 flex-wrap">
      <span className="text-sm font-body tracking-wider mr-1" style={{ color: 'hsl(var(--muted-foreground))' }}>
        ZONES:
      </span>
      {variant.frequencyAffinity.map(hz => {
        const z = ZONE_LABELS[hz];
        return (
          <span
            key={hz}
            className="text-sm font-body px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5"
            style={{ background: `${z?.color || '#888'}18`, color: z?.color || '#888', border: `1px solid ${z?.color || '#888'}30` }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: z?.color || '#888' }} />
            {z?.name || hz}Hz
          </span>
        );
      })}
    </div>
  </div>
  );
};

const StatPill = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div
    className="rounded-lg p-1.5 text-center"
    style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
  >
    <span className="text-[6px] font-body tracking-wider block" style={{ color: 'hsl(var(--muted-foreground))' }}>{label}</span>
    <span className="text-sm font-body font-bold block mt-0.5 leading-tight" style={{ color }}>{value}</span>
  </div>
);

/* ─── Main Panel ─── */
const JadamPanel = ({ frequencyHz, zoneColor, zoneName, environment }: JadamPanelProps) => {
  const [tab, setTab] = useState<'zone' | 'full' | 'calendar'>('zone');

  return (
    <div className="space-y-2">
      <p className="rounded-xl bg-secondary p-3 text-base">JADAM comes from modern South Korea. These app recipe variants are reference ideas, not verified ancient recipes or automatic treatment recommendations. Soil tests, crop needs, and product guidance come first. Children must not mix or apply pesticides, sulfur, or caustic ingredients.</p>
      {/* Tab Switcher */}
      <div className="flex gap-1">
        {[
          { id: 'zone' as const, label: 'ZONE RECIPES', icon: <Beaker className="w-3 h-3" /> },
          { id: 'full' as const, label: 'FULL REF', icon: <FlaskConical className="w-3 h-3" /> },
          { id: 'calendar' as const, label: 'CALENDAR', icon: <CalendarDays className="w-3 h-3" /> },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-body tracking-wider transition-all flex-1 justify-center"
            style={{
              background: tab === t.id ? `${zoneColor}15` : 'hsl(var(--card))',
              border: `1px solid ${tab === t.id ? `${zoneColor}40` : 'hsl(var(--border))'}`,
              color: tab === t.id ? zoneColor : 'hsl(var(--muted-foreground))',
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'zone' && (
        <ZoneMappedView frequencyHz={frequencyHz} zoneColor={zoneColor} environment={environment} />
      )}
      {tab === 'full' && (
        <FullReferenceView zoneColor={zoneColor} environment={environment} />
      )}
      {tab === 'calendar' && (
        <JadamCalendar frequencyHz={frequencyHz} zoneColor={zoneColor} zoneName={zoneName} environment={environment} />
      )}

      {/* Joseon (Morning Calm) attribution */}
      <p className="text-sm font-body text-center pt-1" style={{ color: 'hsl(var(--foreground))' }}>
        JADAM · South Korea · Founded by Youngsang Cho in 1991. Mixtures are for trained grown-ups, not children.
      </p>
    </div>
  );
};

export default JadamPanel;
