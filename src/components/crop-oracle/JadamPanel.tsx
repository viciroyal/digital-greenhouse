import { useState, useMemo } from 'react';
import JadamCalendar from './JadamCalendar';
import {
  JADAM_PROTOCOLS, getProtocolsForZone, ZONE_LABELS,
  type JadamProtocol, type JadamRecipeVariant,
} from '@/data/jadamProtocols';
import { Picture } from '@/components/layout/gardenPictures';
import { PictureButton, PictureLine } from '@/components/layout/toolParts';

interface JadamPanelProps {
  frequencyHz: number;
  zoneColor: string;
  zoneName: string;
  environment: string;
}

const card = 'space-y-3 rounded-xl border border-border p-3';

/* ─── Mixtures for the chosen plant group ─── */
const ZoneMappedView = ({ frequencyHz, environment }: { frequencyHz: number; environment: string }) => {
  const mapped = useMemo(() => getProtocolsForZone(frequencyHz), [frequencyHz]);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  if (mapped.length === 0) return <p>No JADAM mixtures are listed for this plant group yet.</p>;

  return (
    <div className="space-y-3">
      <p>{mapped.length} JADAM {mapped.length > 1 ? 'mixtures' : 'mixture'} for this plant group.</p>
      <ul className="space-y-3">
        {mapped.map(({ protocol, variant }, i) => {
          const isOpen = expandedIdx === i;
          return (
            <li key={`${protocol.id}-${i}`} className={card}>
              <p className="font-semibold"><span aria-hidden="true">{protocol.emoji} </span>{protocol.id}: {variant.name}</p>
              <p>What it is for: {variant.primaryFunction.split(' — ')[0]}</p>
              <PictureButton picture={isOpen ? 'shut' : 'open'} aria-expanded={isOpen} onClick={() => setExpandedIdx(isOpen ? null : i)}>
                {isOpen ? `Close ${variant.name}` : `Open ${variant.name}`}
              </PictureButton>
              {isOpen && <RecipeDetail variant={variant} protocol={protocol} environment={environment} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ─── Every mixture ─── */
const FullReferenceView = ({ environment }: { environment: string }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedVariant, setExpandedVariant] = useState<number | null>(null);

  return (
    <ul className="space-y-3">
      {JADAM_PROTOCOLS.map(protocol => {
        const isOpen = expandedId === protocol.id;
        return (
          <li key={protocol.id} className={card}>
            <p className="font-semibold"><span aria-hidden="true">{protocol.emoji} </span>{protocol.name}: {protocol.fullName}</p>
            <p>Korean name: {protocol.koreanName}. {protocol.variants.length} {protocol.variants.length > 1 ? 'kinds' : 'kind'}.</p>
            <PictureButton picture={isOpen ? 'shut' : 'open'} aria-expanded={isOpen} onClick={() => { setExpandedId(isOpen ? null : protocol.id); setExpandedVariant(null); }}>
              {isOpen ? `Close ${protocol.name}` : `Open ${protocol.name}`}
            </PictureButton>
            {isOpen && <div className="space-y-3">
              <p>{protocol.description}</p>
              <div className="rounded-xl bg-secondary p-3"><p className="font-semibold">How it is said to work</p><p>{protocol.scienceBasis}</p></div>
              <ul className="space-y-3">
                {protocol.variants.map((variant, vi) => {
                  const vOpen = expandedVariant === vi;
                  return (
                    <li key={vi} className={card}>
                      <p className="font-semibold">{variant.name}</p>
                      <p>Plant groups: {variant.frequencyAffinity.map(hz => ZONE_LABELS[hz]?.name || `${hz} Hz`).join(', ')}.</p>
                      <PictureButton picture={vOpen ? 'shut' : 'open'} aria-expanded={vOpen} onClick={() => setExpandedVariant(vOpen ? null : vi)}>
                        {vOpen ? `Close ${variant.name}` : `Open ${variant.name}`}
                      </PictureButton>
                      {vOpen && <RecipeDetail variant={variant} protocol={protocol} environment={environment} />}
                    </li>
                  );
                })}
              </ul>
              {protocol.safetyNotes.length > 0 && <div className="rounded-xl border-2 border-destructive p-3">
                <p className="flex items-center gap-2 font-semibold"><Picture name="grownup" />Safety for grown-ups</p>
                <ul className="list-disc space-y-1 pl-6">{protocol.safetyNotes.map((note, ni) => <li key={ni}>{note}</li>)}</ul>
              </div>}
            </div>}
          </li>
        );
      })}
    </ul>
  );
};

/* ─── One mixture (shared). Amounts and the pot scaling are the working numbers. ─── */
const RecipeDetail = ({ variant, environment }: {
  variant: JadamRecipeVariant;
  protocol: JadamProtocol;
  environment: string;
}) => {
  const isPot = environment === 'pot';
  // Pot scaling: reduce batch sizes to ~1/30th (1-gallon container equivalent)
  const scaleFactor = isPot ? 1 / 30 : 1;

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

  const days = typeof variant.fermentationDays === 'number'
    ? variant.fermentationDays === 0 ? 'Use it right away' : `${variant.fermentationDays} days`
    : `${variant.fermentationDays[0]}–${variant.fermentationDays[1]} days`;
  const method = variant.applicationMethod === 'both' ? 'Spray on leaves and pour on soil' : variant.applicationMethod === 'foliar' ? 'Spray on leaves' : 'Pour on soil';

  return (
    <div className="space-y-3">
      {isPot && <PictureLine picture="goods">Amounts are made smaller for one 1-gallon pot. The full batch is 30 gallons.</PictureLine>}
      <p><strong>What it is for: </strong>{variant.primaryFunction}</p>
      <div>
        <p className="font-semibold">What goes in</p>
        <ul className="mt-1 space-y-2">
          {variant.ingredients.map((ing, ii) => <li key={ii} className="rounded-xl bg-secondary p-3">
            <p className="font-semibold">{scaleQuantity(ing.quantity)} of {ing.name}</p>
            {ing.note && <p>{ing.note}</p>}
          </li>)}
        </ul>
      </div>
      <ul className="space-y-1">
        <li><strong>Mix share: </strong>{variant.ratio}</li>
        <li><strong>Time to sit and ferment: </strong>{days}</li>
        <li><strong>How to use it: </strong>{method}</li>
        <li><strong>How much to use: </strong>{variant.applicationRate}</li>
      </ul>
      {variant.notes && <PictureLine picture="learn">{variant.notes}</PictureLine>}
      <p>Plant groups: {variant.frequencyAffinity.map(hz => ZONE_LABELS[hz]?.name || `${hz} Hz`).join(', ')}.</p>
    </div>
  );
};

/* ─── Main Panel ─── */
const JadamPanel = ({ frequencyHz, zoneColor, zoneName, environment }: JadamPanelProps) => {
  const [tab, setTab] = useState<'zone' | 'full' | 'calendar'>('zone');

  return (
    <div className="space-y-3 text-base leading-relaxed">
      <PictureLine picture="story" className="rounded-xl bg-secondary p-3">JADAM is a way of farming from South Korea. Youngsang Cho started it in 1991.</PictureLine>
      <PictureLine picture="grownup" className="rounded-xl bg-secondary p-3">Mixtures are for trained grown-ups, not children. These recipes are ideas to read. They are not old recipes we have checked, and the app does not set amounts for your garden.</PictureLine>
      <div className="flex flex-wrap gap-2">
        <PictureButton picture="mix" chosen={tab === 'zone'} onClick={() => setTab('zone')}>Mixtures for this plant group</PictureButton>
        <PictureButton picture="help" chosen={tab === 'full'} onClick={() => setTab('full')}>All mixtures</PictureButton>
        <PictureButton picture="calendar" chosen={tab === 'calendar'} onClick={() => setTab('calendar')}>Mixture calendar</PictureButton>
      </div>
      {tab === 'zone' && <ZoneMappedView frequencyHz={frequencyHz} environment={environment} />}
      {tab === 'full' && <FullReferenceView environment={environment} />}
      {tab === 'calendar' && <JadamCalendar frequencyHz={frequencyHz} zoneColor={zoneColor} zoneName={zoneName} environment={environment} />}
    </div>
  );
};

export default JadamPanel;
