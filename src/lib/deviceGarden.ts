/** Device-only records. Successful writes resolve only after the transaction commits. */
const DB = 'garden-on-this-device';
const STORE = 'records';
export const DEVICE_OWNER = 'device';
export const DEVICE_NOTICE = 'This garden stays in this browser. Clearing browser data removes it. People using this browser can see it.';
export const STORAGE_ERROR = 'Not saved on this device. Check that browser storage is allowed and has space, then try again.';

async function open(): Promise<IDBDatabase> {
  if (!globalThis.indexedDB) throw new Error(STORAGE_ERROR);
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error(STORAGE_ERROR));
    request.onblocked = () => reject(new Error('Close other tabs for this garden, then try saving again.'));
  });
}
export async function deviceRead<T>(key: string): Promise<T | null> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get(key);
    tx.oncomplete = () => { db.close(); resolve(request.result ?? null); };
    tx.onabort = tx.onerror = () => { db.close(); reject(new Error(STORAGE_ERROR)); };
  });
}
export async function deviceWriteMany(entries: [string, unknown][], remove: string[] = []): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (const [key, value] of entries) store.put(value, key);
    for (const key of remove) store.delete(key);
    tx.oncomplete = () => { db.close(); window.dispatchEvent(new Event('device-garden-changed')); resolve(); };
    tx.onabort = tx.onerror = () => { db.close(); reject(new Error(STORAGE_ERROR)); };
  });
}
export const deviceWrite = (key: string, value: unknown) => deviceWriteMany([[key, value]]);
/** Serialize changes to one record so simultaneous spot saves cannot overwrite each other. */
export async function deviceUpdate<T>(key: string, update: (value: T | null) => T): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.get(key);
    request.onsuccess = () => { try { store.put(update(request.result ?? null), key); } catch { tx.abort(); } };
    tx.oncomplete = () => { db.close(); window.dispatchEvent(new Event('device-garden-changed')); resolve(); };
    tx.onabort = tx.onerror = () => { db.close(); reject(new Error(STORAGE_ERROR)); };
  });
}
export async function deviceEntries(): Promise<[string, unknown][]> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const keys = store.getAllKeys(); const values = store.getAll();
    tx.oncomplete = () => { db.close(); resolve(keys.result.map((key, i) => [String(key), values.result[i]])); };
    tx.onabort = tx.onerror = () => { db.close(); reject(new Error(STORAGE_ERROR)); };
  });
}