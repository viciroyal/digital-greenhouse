import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, act, cleanup, waitFor } from '@testing-library/react';
import { resetGardenDevice } from './gardenTestProviders';
import { useGardenToolRecord } from '@/hooks/useGardenToolRecord';
import { deviceRead, STORAGE_ERROR } from '@/lib/deviceGarden';

const wrapper = ({ children }: { children: ReactNode }) => {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
beforeEach(resetGardenDevice);
afterEach(cleanup);
describe('Shared garden job saving', () => {
  it('keeps a job tick after successful saving and restores it for a new visitor session', async () => {
    const first = renderHook(() => useGardenToolRecord<string[]>('before:main', []), { wrapper });
    await waitFor(() => expect(first.result.current.load.isSuccess).toBe(true));
    await act(async () => { await first.result.current.save.mutateAsync(['time']); });
    expect(await deviceRead('tool:before:main')).toEqual(['time']);
    first.unmount();
    const second = renderHook(() => useGardenToolRecord<string[]>('before:main', []), { wrapper });
    await waitFor(() => expect(second.result.current.value).toEqual(['time']));
  });
  it('rolls back a tick if the device cannot commit it', async () => {
    const { result } = renderHook(() => useGardenToolRecord<string[]>('before:main', []), { wrapper });
    await waitFor(() => expect(result.current.load.isSuccess).toBe(true));
    Object.defineProperty(globalThis, 'indexedDB', { value: undefined, configurable: true });
    await act(async () => { await expect(result.current.save.mutateAsync(['time'])).rejects.toThrow(STORAGE_ERROR); });
    expect(result.current.value).toEqual([]);
  });
  it('does not turn a failed read into a successful empty list', async () => {
    Object.defineProperty(globalThis, 'indexedDB', { value: undefined, configurable: true });
    const { result } = renderHook(() => useGardenToolRecord<string[]>('before:main', []), { wrapper });
    await waitFor(() => expect(result.current.load.isError).toBe(true));
    await act(async () => { await expect(result.current.save.mutateAsync(['time'])).rejects.toThrow('Load your saved settings'); });
    expect(result.current.load.isError).toBe(true);
  });
});