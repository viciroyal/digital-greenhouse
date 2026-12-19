import { IDBFactory } from 'fake-indexeddb';
const resetGardenDevice = () => Object.defineProperty(globalThis, 'indexedDB', { value: new IDBFactory(), configurable: true });
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { cleanup, renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readSavedBedPlan, bedFromSaved, type SavedBedPlan } from '@/components/crop-oracle/savedBedPlan';
import { estimateBed } from '@/components/crop-oracle/bedEstimate';
import { useSavedBedPlan } from '@/hooks/useSavedBedPlan';
import { deviceWrite } from '@/lib/deviceGarden';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), token: vi.fn(), session: vi.fn(), clerkId: null as string | null }));
vi.mock('@clerk/clerk-react', () => ({ useAuth: () => ({ userId: mocks.clerkId, getToken: mocks.token, isLoaded: true }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mocks.invoke }, auth: { getSession: mocks.session, onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
beforeEach(() => { resetGardenDevice(); mocks.session.mockResolvedValue({ data: { session: null } }); });
afterEach(() => { cleanup(); vi.clearAllMocks(); mocks.clerkId = null; });
const id = '12345678-1234-4234-8234-123456789012';
const plan: SavedBedPlan = { bed: { width: '4', length: '4', custom: false, choices: { [id]: { included: true, start: 'seeds', spacing: '12' } } }, environment: 'raised-bed', zoneHz: [639], proMode: false, hardinessZone: null, hardinessSubZone: null, selectedState: null, slots: [id] };
const wrapper = ({ children }: { children: React.ReactNode }) => {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

describe('Saved bed settings', () => {
  it('round trips bed size, plant selection, start method, and checked spacing with the same counts', () => {
    const restored = readSavedBedPlan(JSON.parse(JSON.stringify(plan)))!;
    const result = estimateBed(bedFromSaved(restored), [{ id, name: 'Lettuce', spacing_inches: '18' }]);
    expect(result.spotsTotal).toBe(16);
    expect(result.seedsTotal).toBe(16);
    expect(result.seedsComplete).toBe(true);
    expect(restored.slots).toEqual([id]);
  });
  it('rejects corrupted dimensions, spacing, and starting choices', () => {
    expect(readSavedBedPlan({ ...plan, bed: { ...plan.bed, width: '-4' } })).toBeNull();
    expect(readSavedBedPlan({ ...plan, bed: { ...plan.bed, choices: { [id]: { included: true, start: 'seeds', spacing: 'Infinity' } } } })).toBeNull();
    expect(readSavedBedPlan({ ...plan, slots: ['not-an-id'] })).toBeNull();
  });
  it('saves on the device for signed-out visitors without calling private endpoints', async () => {
    const { result } = renderHook(() => useSavedBedPlan(null), { wrapper });
    await waitFor(() => expect(result.current.load.isSuccess).toBe(true));
    expect(result.current.owner).toBe('device');
    await act(async () => { await result.current.save.mutateAsync(plan); });
    expect(result.current.load.data?.plan).toEqual(plan);
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
  it('saves using a verified-session bearer token, without a client-supplied owner, and reloads the snapshot', async () => {
    mocks.clerkId = 'user_test'; mocks.token.mockResolvedValue('test-only-token');
    mocks.invoke.mockResolvedValueOnce({ data: { plan: null, savedAt: null }, error: null }).mockResolvedValueOnce({ data: { savedAt: '2026-12-19' }, error: null });
    const { result } = renderHook(() => useSavedBedPlan(null), { wrapper });
    await waitFor(() => expect(result.current.load.isSuccess).toBe(true));
    await act(async () => { await result.current.save.mutateAsync(plan); });
    const options = mocks.invoke.mock.calls[1][1];
    expect(options.body).toEqual({ action: 'save', plan });
    expect(options.headers.Authorization).toBe('Bearer test-only-token');
    await waitFor(() => expect(result.current.load.data?.plan).toEqual(plan));
  });
  it('waits for account identity before loading, without restoring the separate device garden', async () => {
    await deviceWrite('bed-plan', { plan, savedAt: 'device' });
    let finishSession: (value: unknown) => void;
    mocks.session.mockReturnValue(new Promise(resolve => { finishSession = resolve; }));
    mocks.invoke.mockResolvedValue({ data: { plan: null, savedAt: null }, error: null });
    const { result } = renderHook(() => useSavedBedPlan(null), { wrapper });
    expect(result.current.isLoaded).toBe(false);
    expect(result.current.load.data).toBeUndefined();
    await act(async () => finishSession({ data: { session: { user: { id: 'family-account' }, access_token: 'test-only-token' } } }));
    await waitFor(() => expect(result.current.load.isSuccess).toBe(true));
    expect(result.current.owner).toBe('cloud:family-account');
    expect(result.current.load.data?.plan).toBeNull();
  });
  it('reports failed saving and does not replace the previously saved snapshot', async () => {
    mocks.session.mockResolvedValue({ data: { session: { user: { id: 'test-cloud-user' }, access_token: 'test-only-token' } } });
    mocks.invoke.mockResolvedValueOnce({ data: { plan, savedAt: 'old' }, error: null }).mockResolvedValueOnce({ data: null, error: new Error('offline') });
    const { result } = renderHook(() => useSavedBedPlan('test-cloud-user'), { wrapper });
    await waitFor(() => expect(result.current.load.isSuccess).toBe(true));
    await act(async () => { await expect(result.current.save.mutateAsync({ ...plan, bed: { ...plan.bed, width: '8' } })).rejects.toThrow('Not saved or loaded'); });
    expect(result.current.load.data?.plan?.bed.width).toBe('4');
  });
});