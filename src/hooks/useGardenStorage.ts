import { useAuth } from '@clerk/clerk-react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DEVICE_OWNER, deviceRead, deviceWrite } from '@/lib/deviceGarden';

/** Account and device data never share cache keys or storage. */
export function useGardenStorage(cloudUserId: string | null = null) {
  const { userId, getToken, isLoaded } = useAuth();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSessionId(data.session?.user?.id ?? null); setSessionReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_, session) => { setSessionId(session?.user?.id ?? null); setSessionReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  const cloudOwnerId = cloudUserId ?? sessionId;
  const owner = userId ? `clerk:${userId}` : cloudOwnerId ? `cloud:${cloudOwnerId}` : DEVICE_OWNER;
  const client = useQueryClient();
  useEffect(() => () => { if (owner !== DEVICE_OWNER) client.removeQueries({ predicate: q => q.queryKey.includes(owner) }); }, [owner, client]);
  const call = async (body: unknown) => {
    const token = userId ? await getToken() : (await supabase.auth.getSession()).data.session?.access_token;
    if (!token || owner === DEVICE_OWNER) throw new Error('Your account session ended. Sign in again or use the device garden.');
    const { data, error } = await supabase.functions.invoke('garden-bed-settings', { body, headers: { Authorization: `Bearer ${token}` } });
    if (error || data?.error) throw new Error(data?.error || 'Not saved or loaded. Check your connection and try again.');
    return data;
  };
  return { owner, isLoaded: isLoaded && sessionReady, device: owner === DEVICE_OWNER, call,
    saveFile: async (file: Blob): Promise<string> => {
      if (!['image/jpeg','image/png','image/gif','image/webp','application/pdf'].includes(file.type) || file.size > 10 * 1024 * 1024) throw new Error('Choose an image or PDF under 10 MB.');
      if (owner === DEVICE_OWNER) { const path = `journal-file:${crypto.randomUUID()}`; await deviceWrite(path, file); return path; }
      const upload = await call({ action: 'file-upload', mime: file.type });
      const { error } = await supabase.storage.from('field-journal').uploadToSignedUrl(upload.path, upload.token, file, { contentType: file.type });
      if (error) throw new Error('Your journal file did not save. Please try again.');
      return upload.path;
    },
    fileUrl: async (path: string): Promise<string> => {
      if (owner !== DEVICE_OWNER) return (await call({ action: 'file-url', path })).url;
      const blob = await deviceRead<Blob>(path); if (!blob) throw new Error('This journal file could not be found on this device.');
      return URL.createObjectURL(blob);
    },
    read: async <T,>(key: string): Promise<T | null> => owner === DEVICE_OWNER ? deviceRead<T>(`tool:${key}`) : (await call({ action: 'tool-load', key })).value,
    write: async (key: string, value: unknown) => { if (owner === DEVICE_OWNER) await deviceWrite(`tool:${key}`, value); else await call({ action: 'tool-save', key, value }); },
  };
}