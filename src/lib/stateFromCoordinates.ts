import { STATE_HARDINESS_ZONES } from '@/data/stateHardinessZones';

/** A weather area: latitude and longitude kept to two decimal places, never the exact spot. */
export interface WeatherLocation { lat: number; lon: number }

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Reduces a device position to a rounded area (about a mile wide). Returns null for impossible values. */
export function roundedLocation(lat: number, lon: number): WeatherLocation | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { lat: round2(lat), lon: round2(lon) };
}

/** Reads a weather area from saved or passed-along data. Anything not already rounded is refused. */
export function readWeatherLocation(value: unknown): WeatherLocation | null {
  if (!value || typeof value !== 'object') return null;
  const { lat, lon } = value as Record<string, unknown>;
  if (typeof lat !== 'number' || typeof lon !== 'number') return null;
  const rounded = roundedLocation(lat, lon);
  return rounded && rounded.lat === lat && rounded.lon === lon ? rounded : null;
}

type StateShape = { name: string; shape: import('geojson').Feature };
let shapes: Promise<StateShape[]> | null = null;

/**
 * State outlines come from the US Census Bureau through the us-atlas package (ISC licence, Michael Bostock).
 * They are bundled with the app and loaded only when a family presses the location button,
 * so a position is matched on the device and never sent to a look-up service.
 */
function loadShapes() {
  shapes ??= Promise.all([import('us-atlas/states-10m.json'), import('topojson-client')]).then(([atlas, topo]) => {
    const data = ((atlas as any).default ?? atlas) as any;
    const collection = topo.feature(data, data.objects.states) as unknown as import('geojson').FeatureCollection;
    return collection.features.map(shape => ({ name: String((shape.properties as any)?.name ?? ''), shape }));
  });
  shapes.catch(() => { shapes = null; });
  return shapes;
}

/** The state that contains this position, or null when it is outside the states the app knows. */
export async function stateFromCoordinates(lat: number, lon: number): Promise<string | null> {
  if (!roundedLocation(lat, lon)) return null;
  const [{ geoContains }, list] = await Promise.all([import('d3-geo'), loadShapes()]);
  const match = list.find(({ shape }) => geoContains(shape as any, [lon, lat]));
  return match && match.name in STATE_HARDINESS_ZONES ? match.name : null;
}
