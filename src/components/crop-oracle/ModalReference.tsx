import { useState } from 'react';
import { HARMONIC_ZONES } from '@/data/harmonicZoneProtocol';
import { Picture } from '@/components/layout/gardenPictures';
import { OpenCloseButton, PictureLine } from '@/components/layout/toolParts';

/** Plain words for each music name. The scale steps and special note are the real music facts. */
const MODES = [
  { mode: 'Ionian', sound: 'A bright, steady sound.', plants: 'Main plants that the garden starts with.', interval: 'Natural 7th', scaleFormula: '1 2 3 4 5 6 7' },
  { mode: 'Dorian', sound: 'A warm, strong sound.', plants: 'Plants that like water and keep going when it is dry.', interval: 'Raised 6th', scaleFormula: '1 2 ♭3 4 5 6 ♭7' },
  { mode: 'Phrygian', sound: 'A tense, changing sound.', plants: 'Plants that like sun and add nitrogen to soil. Nitrogen is a plant food.', interval: 'Flat 2nd', scaleFormula: '1 ♭2 ♭3 4 5 ♭6 ♭7' },
  { mode: 'Lydian', sound: 'A light, floating sound.', plants: 'Plants that work with helpful fungi in the soil.', interval: 'Raised 4th (♯11)', scaleFormula: '1 2 3 ♯4 5 6 7' },
  { mode: 'Mixolydian', sound: 'A bold, bluesy sound.', plants: 'Plants with strong smells. Some bring bees.', interval: 'Flat 7th', scaleFormula: '1 2 3 4 5 6 ♭7' },
  { mode: 'Aeolian', sound: 'A quiet, thoughtful sound.', plants: 'Plants people have used as medicine. Ask a grown-up before touching them.', interval: 'Flat 6th', scaleFormula: '1 2 ♭3 4 5 ♭6 ♭7' },
  { mode: 'Locrian', sound: 'An unsettled sound.', plants: 'Guard plants, such as garlic and onion.', interval: 'Diminished 5th', scaleFormula: '1 ♭2 ♭3 4 ♭5 ♭6 ♭7' },
];

const ModalReference = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 text-base leading-relaxed">
      <OpenCloseButton open={open} name="the seven music groups" onClick={() => setOpen(!open)} />
      {open && <div className="space-y-3">
        <p>There are seven groups. Each group has one music note and one music name.</p>
        <p>The groups are this app’s own way to sort plants. They are not plant science.</p>
        <ul className="space-y-3">
          {MODES.map((m, i) => {
            const zone = HARMONIC_ZONES[i];
            return (
              <li key={m.mode} className="space-y-2 rounded-xl border border-border p-3">
                <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name="modal" />Group {i + 1}: note {zone.note}, called {m.mode}</h5>
                <PictureLine picture="read"><strong>How it sounds: </strong>{m.sound}</PictureLine>
                <PictureLine picture="plants"><strong>Plants in this group: </strong>{m.plants}</PictureLine>
                <details>
                  <summary className="flex min-h-11 cursor-pointer items-center gap-2 py-2 font-semibold"><Picture name="grownup" />For grown-ups: music details</summary>
                  <ul className="space-y-1">
                    <li>Group name in this app: {zone.agroIdentity}</li>
                    <li>Sound number: {zone.frequencyHz} Hz</li>
                    <li>Scale steps: {m.scaleFormula}</li>
                    <li>Special note: {m.interval}</li>
                    <li>Mineral linked to this group: {zone.dominantMineral} ({zone.mineralSymbol})</li>
                    <li>Element linked to this group: {zone.element}</li>
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
      </div>}
    </div>
  );
};

export default ModalReference;
