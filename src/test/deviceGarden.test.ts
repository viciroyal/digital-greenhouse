import { Blob as NativeBlob, File as NativeFile } from 'node:buffer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { deviceRead, deviceWrite, deviceWriteMany, deviceEntries, STORAGE_ERROR } from '@/lib/deviceGarden';
import { devicePlantedLoad, devicePlantedSave, validatePlantPhoto } from '@/lib/devicePlanted';
import { transferDeviceGarden } from '@/lib/gardenTransfer';
import { allSavedSpots, type PlacesPlan } from '../../supabase/functions/garden-bed-settings/plantedSpots';
import type { SavedBedPlan } from '@/components/crop-oracle/savedBedPlan';

const id = '00000000-0000-4000-8000-000000000001';
const plan: SavedBedPlan = { bed: { width: '4', length: '4', custom: false, choices: { [id]: { included: true, start: 'seeds', spacing: '12' } } },
  environment: 'raised-bed', zoneHz: [528], proMode: true, slots: [id], marks: { [id]: [[1, 1]] }, hardinessZone: 8, hardinessSubZone: '8a', selectedState: null };
beforeEach(() => { Object.defineProperty(globalThis, 'Blob', { value: NativeBlob, configurable: true }); Object.defineProperty(globalThis, 'File', { value: NativeFile, configurable: true }); Object.defineProperty(globalThis, 'indexedDB', { value: new IDBFactory(), configurable: true, writable: true }); });
describe('Device garden persistence', () => {
  it('keeps a validated bed snapshot and checklist after another read', async () => {
    await deviceWriteMany([['bed-plan', { plan, savedAt: '2026-12-19T00:00:00Z' }], ['tool:before:main', ['soil', 'water']]]);
    expect(await deviceRead('bed-plan')).toEqual({ plan, savedAt: '2026-12-19T00:00:00Z' });
    expect(await deviceRead('tool:before:main')).toEqual(['soil', 'water']);
  });
  it('does not claim success if browser storage is unavailable', async () => {
    Object.defineProperty(globalThis, 'indexedDB', { value: undefined, configurable: true });
    await expect(deviceWrite('bed-plan', plan)).rejects.toThrow(STORAGE_ERROR);
  });
  it('reports aborted transactions instead of claiming a save', async () => {
    await deviceWrite('first', true);
    const original = IDBFactory.prototype.open;
    const spy = vi.spyOn(indexedDB, 'open').mockImplementation(function(...args) {
      const req = original.apply(this, args);
      req.addEventListener('success', () => {
        const transaction = req.result.transaction.bind(req.result);
        req.result.transaction = (...params) => { const tx = transaction(...params); queueMicrotask(() => tx.abort()); return tx; };
      });
      return req;
    });
    await expect(deviceWrite('second', true)).rejects.toThrow(STORAGE_ERROR); spy.mockRestore();
    expect(await deviceRead('second')).toBeNull();
  });
  it('keeps planted ticks, notes and photos for the saved physical spot', async () => {
    await deviceWrite('bed-plan', { plan });
    const key = allSavedSpots(plan as PlacesPlan)[0].key;
    await devicePlantedSave(key, { planted: true, notes: 'First leaf', photoPath: null, file: new File(['picture'], 'plant.png', { type: 'image/png' }) });
    const records = await devicePlantedLoad();
    expect(records[0]).toMatchObject({ spot_key: key, planted: true, notes: 'First leaf' });
    expect(records[0].photoBlob?.size).toBe(7);
    const plantedAt = records[0].planted_at;
    await devicePlantedSave(key, { planted: true, notes: 'Second leaf', photoPath: records[0].photo_path });
    expect((await devicePlantedLoad())[0].planted_at).toBe(plantedAt);
    await deviceWrite('bed-plan', { plan: { ...plan, bed: { ...plan.bed, width: '6' } } });
    expect(await devicePlantedLoad()).toEqual([]);
    await expect(devicePlantedSave(key, { planted: true, notes: '', photoPath: null })).rejects.toThrow('Save your marked spots');
  });
  it('rejects wrong photo types and oversized plant photos', () => {
    expect(() => validatePlantPhoto(new Blob(['text'], { type: 'text/html' }))).toThrow('JPG');
    expect(() => validatePlantPhoto(new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: 'image/png' }))).toThrow('under 5 MB');
  });
  it('keeps both spots when separate planting jobs save at the same time', async () => {
    const twoSpots = { ...plan, marks: { [id]: [[1, 1], [1, 2]] } } as SavedBedPlan;
    await deviceWrite('bed-plan', { plan: twoSpots });
    const spots = allSavedSpots(twoSpots as PlacesPlan);
    await Promise.all(spots.map((spot, i) => devicePlantedSave(spot.key, { planted: true, notes: `Plant ${i + 1}`, photoPath: null })));
    expect((await devicePlantedLoad()).map(r => r.notes).sort()).toEqual(['Plant 1', 'Plant 2']);
  });
  it('retains the device garden if an explicitly requested transfer fails', async () => {
    await deviceWrite('bed-plan', { plan });
    const target = { savePlan: vi.fn().mockRejectedValue(new Error('Account is offline')), saveSpot: vi.fn(), saveFile: vi.fn(), write: vi.fn() };
    await expect(transferDeviceGarden(target)).rejects.toThrow('Account is offline');
    expect(await deviceRead('bed-plan')).toEqual({ plan });
    expect(target.saveSpot).not.toHaveBeenCalled();
  });
  it('transfers garden tools and planted records only through the chosen account target', async () => {
    await deviceWriteMany([['bed-plan', { plan }], ['tool:before:main', ['water']], ['tool:soil-configs', [{ name: 'My soil' }]]]);
    await devicePlantedSave(allSavedSpots(plan as PlacesPlan)[0].key, { planted: true, notes: 'Grew today', photoPath: null });
    const target = { savePlan: vi.fn(), saveSpot: vi.fn(), saveFile: vi.fn(), write: vi.fn() };
    await transferDeviceGarden(target);
    expect(target.write).toHaveBeenCalledWith('before:main', ['water']);
    expect(target.write).toHaveBeenCalledWith('soil-configs', [{ name: 'My soil' }]);
    expect(target.savePlan).toHaveBeenCalledWith(plan);
    expect(target.saveSpot).toHaveBeenCalledWith(allSavedSpots(plan as PlacesPlan)[0].key, expect.objectContaining({ planted: true, notes: 'Grew today' }));
    expect((await deviceEntries()).map(([key]) => key)).toContain('bed-plan');
  });
});