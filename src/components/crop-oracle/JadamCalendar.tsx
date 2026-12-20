import { useMemo, useState } from 'react';
import BrewCard from './BrewCard';
import { getLunarPhase, type LunarPhaseData, type PlantingType } from '@/hooks/useLunarPhase';
import { JADAM_PROTOCOLS, type JadamProtocolId } from '@/data/jadamProtocols';
import { Picture } from '@/components/layout/gardenPictures';
import { PictureButton, PictureLine } from '@/components/layout/toolParts';

interface JadamCalendarProps {
  frequencyHz: number;
  zoneColor: string;
  zoneName: string;
  environment: string;
}

interface JadamTiming {
  protocol: JadamProtocolId;
  priority: 'optimal' | 'good' | 'avoid';
  reason: string;
}

/** The short JADAM names, each with the same plain meaning everywhere. */
const PLAIN_NAME: Record<JadamProtocolId, string> = { JMS: 'soil-life mix', JLF: 'liquid plant food', JNP: 'plant-based bug spray', JS: 'sulfur mix', JWA: 'sticking mix' };

const LUNAR_JADAM_MAP: Record<PlantingType, JadamTiming[]> = {
  leaf: [
    { protocol: 'JMS', priority: 'optimal', reason: 'Tradition says leaves grow fast in this moon phase.' },
    { protocol: 'JLF', priority: 'good', reason: 'It can be sprayed on leaves now.' },
    { protocol: 'JNP', priority: 'good', reason: 'It protects young leaves.' },
    { protocol: 'JWA', priority: 'good', reason: 'It helps sprays stick to leaves.' },
    { protocol: 'JS', priority: 'avoid', reason: 'Sulfur can stress tender new leaves. Wait for the root phase.' },
  ],
  fruit: [
    { protocol: 'JLF', priority: 'optimal', reason: 'Fruit needs the most plant food now.' },
    { protocol: 'JNP', priority: 'good', reason: 'It protects growing fruit.' },
    { protocol: 'JMS', priority: 'good', reason: 'It keeps helping the roots while fruit grows.' },
    { protocol: 'JWA', priority: 'good', reason: 'It helps bug sprays stick.' },
    { protocol: 'JS', priority: 'avoid', reason: 'Sulfur can mark growing fruit. Use it in the root phase.' },
  ],
  root: [
    { protocol: 'JLF', priority: 'optimal', reason: 'Pour it on the soil for the roots.' },
    { protocol: 'JS', priority: 'optimal', reason: 'It is used against plant fungus. There is no fruit to mark now.' },
    { protocol: 'JMS', priority: 'optimal', reason: 'Tradition says roots take it up fastest now.' },
    { protocol: 'JWA', priority: 'good', reason: 'Make it ready for later sprays.' },
    { protocol: 'JNP', priority: 'avoid', reason: 'Leaf sprays are said to work less well in this phase.' },
  ],
  harvest: [
    { protocol: 'JNP', priority: 'optimal', reason: 'It protects ripe plants. Use it early in the morning, before picking.' },
    { protocol: 'JWA', priority: 'good', reason: 'It helps protecting sprays stick.' },
    { protocol: 'JMS', priority: 'avoid', reason: 'Wait. This is picking time, not growing time.' },
    { protocol: 'JLF', priority: 'avoid', reason: 'Plant food now can water down the sweetness. Wait for the root phase.' },
    { protocol: 'JS', priority: 'avoid', reason: 'Sulfur would be left on picked food. Wait.' },
  ],
};

const CSA_JADAM_FOCUS: Record<number, { protocols: JadamProtocolId[]; note: string }> = {
  0: { protocols: ['JMS', 'JLF'], note: 'Rest season. Get soil-life mix and liquid plant food ready for spring.' },
  1: { protocols: ['JMS', 'JLF'], note: 'Cool season. Soil-life mix for the soil. Liquid plant food for roots.' },
  2: { protocols: ['JLF', 'JNP'], note: 'Hot season. Liquid plant food and bug spray.' },
  3: { protocols: ['JNP', 'JS'], note: 'Picking season. Bug spray, and sulfur mix against fungus.' },
};

const PRIORITY_WORDS = { optimal: 'Best time', good: 'Good time', avoid: 'Wait' };
const BREW_IDS: JadamProtocolId[] = ['JMS', 'JLF', 'JNP', 'JS', 'JWA'];
const GUIDE = [
  ['🌒 Leaf phase', 'Soil-life mix, and plant food on leaves.'],
  ['🌔 Fruit phase', 'Plant food and bug spray.'],
  ['🌗 Root phase', 'Plant food on soil, sulfur mix and soil-life mix.'],
  ['🌕 Harvest', 'Bug spray only. No plant food.'],
];
const title = 'flex items-center gap-2 text-lg font-semibold';

const JadamCalendar = ({ frequencyHz, zoneColor, zoneName, environment }: JadamCalendarProps) => {
  const [activeBrewId, setActiveBrewId] = useState<JadamProtocolId | null>(null);
  const lunar = useMemo(() => getLunarPhase(), []);
  const timings = LUNAR_JADAM_MAP[lunar.plantingType];
  const csaFocus = CSA_JADAM_FOCUS[lunar.seasonalMovement.phase];

  const activeProtocol = activeBrewId ? JADAM_PROTOCOLS.find(p => p.id === activeBrewId) : null;

  // Build a 7-day lookahead
  const lookahead = useMemo(() => {
    const days: { date: Date; lunar: LunarPhaseData; label: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const l = getLunarPhase(d);
      days.push({
        date: d,
        lunar: l,
        label: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      });
    }
    return days;
  }, []);

  return (
    <div className="space-y-5 text-base leading-relaxed">
      <PictureLine picture="about" className="rounded-xl bg-secondary p-3">This calendar follows moon-planting tradition. It is not proven science.</PictureLine>

      <section aria-label="The moon today" className="space-y-1 rounded-xl border border-border p-3">
        <h5 className={title}><Picture name="calendar" />The moon today</h5>
        <p><span aria-hidden="true">{lunar.phaseEmoji} </span>{lunar.phaseLabel}, in {lunar.zodiacSign}.</p>
        <p>{lunar.plantingLabel}</p>
        <p>Season: {lunar.seasonalMovement.name}.</p>
        <p><strong>What to work on this season: </strong>{csaFocus.note}</p>
      </section>

      <section aria-label="Mixtures for today" className="space-y-2">
        <h5 className={title}><Picture name="mix" />Mixtures for today</h5>
        <ul className="space-y-2">
          {timings.map(timing => {
            const protocol = JADAM_PROTOCOLS.find(p => p.id === timing.protocol);
            if (!protocol) return null;
            return (
              <li key={timing.protocol} className={`rounded-xl border p-3 ${timing.priority === 'optimal' ? 'border-primary bg-secondary' : 'border-border'}`}>
                <p className="font-semibold"><span aria-hidden="true">{protocol.emoji} </span>{protocol.id} ({PLAIN_NAME[protocol.id]}): {PRIORITY_WORDS[timing.priority]}</p>
                <p>{timing.reason}</p>
                {csaFocus.protocols.includes(timing.protocol) && <p>This is also a mixture for this season.</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="The next 7 days" className="space-y-2">
        <h5 className={title}><Picture name="weekly" />The next 7 days</h5>
        <ul className="space-y-1">
          {lookahead.map((day, i) => {
            const best = LUNAR_JADAM_MAP[day.lunar.plantingType].find(t => t.priority === 'optimal');
            return <li key={i} className={`rounded-xl border p-2 ${i === 0 ? 'border-primary' : 'border-border'}`}>
              <strong>{day.label}:</strong> <span aria-hidden="true">{day.lunar.phaseEmoji} </span>{day.lunar.plantingType} day{best ? `. Best mixture: ${best.protocol} (${PLAIN_NAME[best.protocol]})` : ''}.
            </li>;
          })}
        </ul>
      </section>

      <section aria-label="Moon phase guide" className="space-y-2 rounded-xl border border-border p-3">
        <h5 className={title}><Picture name="help" />Moon phase guide</h5>
        <ul className="space-y-1">{GUIDE.map(([phase, words]) => <li key={phase}><strong>{phase}:</strong> {words}</li>)}</ul>
      </section>

      <section aria-label="Recipe cards" className="space-y-2">
        <h5 className={title}><Picture name="print" />Recipe cards</h5>
        <div className="flex flex-wrap gap-2">
          {BREW_IDS.map(id => {
            const protocol = JADAM_PROTOCOLS.find(p => p.id === id)!;
            return <PictureButton key={id} picture="mix" onClick={() => setActiveBrewId(id)}>
              Open the {id} recipe card ({PLAIN_NAME[id]}){protocol.variants.length > 1 ? `, ${protocol.variants.length} kinds` : ''}
            </PictureButton>;
          })}
        </div>
      </section>

      {activeProtocol && (
        <BrewCard
          protocol={activeProtocol}
          zoneColor={zoneColor}
          zoneName={zoneName}
          frequencyHz={frequencyHz}
          environment={environment}
          onClose={() => setActiveBrewId(null)}
        />
      )}
    </div>
  );
};

export default JadamCalendar;
