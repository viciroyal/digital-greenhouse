import { useState } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import { STATE_HARDINESS_ZONES } from '@/data/stateHardinessZones';
import { roundedLocation, stateFromCoordinates, type WeatherLocation } from '@/lib/stateFromCoordinates';

export interface FoundState { state: string; zone: number; subZone: string; weatherLocation: WeatherLocation }

const MESSAGES = {
  denied: 'Location is turned off for this site. Pick your state from the list.',
  failed: 'We could not find your location. Pick your state from the list.',
  outside: 'We could not match your location to a state. Pick your state from the list.',
};

/**
 * Asks the device for its location only when pressed, never when a page opens.
 * The state is matched on the device; only a rounded area is handed to the page.
 */
export default function FindMyStateButton({ onFound, label = 'Find my state', className = '' }: { onFound: (found: FoundState) => void; label?: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const find = () => {
    if (busy) return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) { setMessage(MESSAGES.failed); return; }
    setBusy(true); setMessage('');
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        const { latitude, longitude } = position.coords;
        const weatherLocation = roundedLocation(latitude, longitude);
        const state = weatherLocation ? await stateFromCoordinates(latitude, longitude) : null;
        if (!state || !weatherLocation) { setMessage(MESSAGES.outside); return; }
        const info = STATE_HARDINESS_ZONES[state];
        setMessage(`${state} — growing zone ${info.subZone}`);
        onFound({ state, zone: info.zone, subZone: info.subZone, weatherLocation });
      } catch {
        setMessage(MESSAGES.failed);
      } finally {
        setBusy(false);
      }
    }, error => {
      setBusy(false);
      setMessage(error?.code === 1 ? MESSAGES.denied : MESSAGES.failed);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
  };

  return (
    <div className={`find-my-state ${className}`}>
      <button type="button" className="scene-button w-full gap-2" onClick={find} disabled={busy} aria-busy={busy}>
        <Picture name="findPlace" />
        <span>{busy ? 'Finding your state…' : label}</span>
      </button>
      <p role="status" className="mt-2 text-base text-foreground empty:hidden">{message}</p>
    </div>
  );
}
