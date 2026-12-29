import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, renderHook } from '@testing-library/react';
import FindMyStateButton from '@/components/FindMyStateButton';
import { roundedLocation, readWeatherLocation, stateFromCoordinates } from '@/lib/stateFromCoordinates';
import { useWeatherAlert, weatherUrl } from '@/hooks/useWeatherAlert';
import { readSavedBedPlan } from '@/components/crop-oracle/savedBedPlan';

const mockGeolocation = (impl: (ok: PositionCallback, fail: PositionErrorCallback) => void) => {
  const getCurrentPosition = vi.fn(impl);
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
  return getCurrentPosition;
};
const at = (latitude: number, longitude: number) => ({ coords: { latitude, longitude } }) as GeolocationPosition;

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('matching a position to a state on the device', () => {
  it.each([
    ['Conyers', 33.6676, -84.0188, 'Georgia'],
    ['Kansas City, Kansas', 39.11, -94.63, 'Kansas'],
    ['Kansas City, Missouri', 39.1, -94.58, 'Missouri'],
    ['Bristol, Tennessee', 36.58, -82.19, 'Tennessee'],
    ['Bristol, Virginia', 36.61, -82.18, 'Virginia'],
    ['Anchorage', 61.2, -149.9, 'Alaska'],
    ['Honolulu', 21.31, -157.86, 'Hawaii'],
  ])('%s is in the right state', async (_place, lat, lon, state) => {
    expect(await stateFromCoordinates(lat, lon)).toBe(state);
  });
  it('gives no state outside the states the app knows', async () => {
    expect(await stateFromCoordinates(43.65, -79.38)).toBeNull(); // Toronto
    expect(await stateFromCoordinates(51.5, -0.12)).toBeNull(); // London
    expect(await stateFromCoordinates(18.45, -66.07)).toBeNull(); // San Juan
  });
});

describe('rounded weather area', () => {
  it('keeps two decimal places only', () => {
    expect(roundedLocation(33.667612, -84.018834)).toEqual({ lat: 33.67, lon: -84.02 });
    expect(roundedLocation(91, 0)).toBeNull();
  });
  it('refuses an exact position', () => {
    expect(readWeatherLocation({ lat: 33.67, lon: -84.02 })).toEqual({ lat: 33.67, lon: -84.02 });
    expect(readWeatherLocation({ lat: 33.667612, lon: -84.018834 })).toBeNull();
    expect(readWeatherLocation(undefined)).toBeNull();
  });
});

describe('Find my state button', () => {
  it('does not ask for location until it is pressed', () => {
    const ask = mockGeolocation(() => {});
    render(<FindMyStateButton onFound={() => {}} />);
    expect(ask).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Find my state' }));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Finding your state…' })).toBeDisabled();
  });
  it('fills the state and zone and hands over only a rounded area', async () => {
    mockGeolocation(ok => ok(at(33.667612, -84.018834)));
    const onFound = vi.fn();
    render(<FindMyStateButton onFound={onFound} />);
    fireEvent.click(screen.getByRole('button', { name: 'Find my state' }));
    await waitFor(() => expect(onFound).toHaveBeenCalledWith({ state: 'Georgia', zone: 8, subZone: '8b', weatherLocation: { lat: 33.67, lon: -84.02 } }));
    expect(screen.getByRole('status')).toHaveTextContent('Georgia — growing zone 8b');
  });
  it('says to pick from the list when location is refused', async () => {
    mockGeolocation((_ok, fail) => fail({ code: 1 } as GeolocationPositionError));
    const onFound = vi.fn();
    render(<FindMyStateButton onFound={onFound} />);
    fireEvent.click(screen.getByRole('button', { name: 'Find my state' }));
    expect(await screen.findByText('Location is turned off for this site. Pick your state from the list.')).toBeInTheDocument();
    expect(onFound).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Find my state' })).toBeEnabled();
  });
  it('says so when the place is outside the states', async () => {
    mockGeolocation(ok => ok(at(51.5, -0.12)));
    const onFound = vi.fn();
    render(<FindMyStateButton onFound={onFound} />);
    fireEvent.click(screen.getByRole('button', { name: 'Find my state' }));
    expect(await screen.findByText('We could not match your location to a state. Pick your state from the list.')).toBeInTheDocument();
    expect(onFound).not.toHaveBeenCalled();
  });
});

describe('local weather', () => {
  it('asks for no weather without an allowed location', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useWeatherAlert(null));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.hasLocation).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });
  it('asks for weather with rounded coordinates only', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ current: { temperature_2m: 20 }, daily: { temperature_2m_min: [0], temperature_2m_max: [25] } }) });
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useWeatherAlert({ lat: 33.67, lon: -84.02 }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toBe(weatherUrl({ lat: 33.67, lon: -84.02 }));
    expect(url).toContain('latitude=33.67&longitude=-84.02&');
    expect(url).toContain('timezone=auto');
    expect(result.current.currentTempF).toBe(68);
    expect(result.current.alerts.map(alert => alert.type)).toEqual(['frost']);
  });
  it('never sends an exact position, even if one is passed in', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useWeatherAlert({ lat: 33.667612, lon: -84.018834 }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.hasLocation).toBe(false);
  });
  it('stops showing weather when the location is cleared', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ current: { temperature_2m: 20 } }) });
    vi.stubGlobal('fetch', fetchMock);
    const { result, rerender } = renderHook(({ area }) => useWeatherAlert(area), { initialProps: { area: { lat: 33.67, lon: -84.02 } as { lat: number; lon: number } | null } });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    rerender({ area: null });
    expect(result.current.hasLocation).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('reports calmly when the weather service fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    const { result } = renderHook(() => useWeatherAlert({ lat: 33.67, lon: -84.02 }));
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.hasLocation).toBe(true);
  });
});

describe('saved garden plans', () => {
  const plan = { bed: { width: '4', length: '8', custom: false, choices: {} }, environment: 'raised-bed', zoneHz: [528], proMode: false, hardinessZone: 8, hardinessSubZone: '8b', selectedState: 'Georgia', slots: [] };
  it('opens an older plan with no weather area', () => {
    expect(readSavedBedPlan(plan)?.weatherLocation).toBeUndefined();
  });
  it('keeps a rounded weather area', () => {
    expect(readSavedBedPlan({ ...plan, weatherLocation: { lat: 33.67, lon: -84.02 } })?.weatherLocation).toEqual({ lat: 33.67, lon: -84.02 });
  });
  it('refuses an exact position', () => {
    expect(readSavedBedPlan({ ...plan, weatherLocation: { lat: 33.667612, lon: -84.018834 } })).toBeNull();
  });
});
