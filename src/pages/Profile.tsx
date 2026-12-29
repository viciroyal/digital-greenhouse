import { useEffect, useState, lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useQuery } from '@tanstack/react-query';
import PageHeader from '@/components/layout/PageHeader';
import PageLoading from '@/components/layout/PageLoading';
import ContinueGardenButton from '@/components/crop-oracle/ContinueGardenButton';
import { useSavedBedPlan } from '@/hooks/useSavedBedPlan';
import { usePlantedSpots } from '@/hooks/usePlantedSpots';
import { useGardenStorage } from '@/hooks/useGardenStorage';
import { useGardenToolRecord } from '@/hooks/useGardenToolRecord';
import { useAdminRole } from '@/hooks/useAdminRole';
import { DEVICE_NOTICE, deviceRead } from '@/lib/deviceGarden';
import { transferDeviceGarden } from '@/lib/gardenTransfer';
import { readSavedBedPlan } from '@/components/crop-oracle/savedBedPlan';
import { supabase } from '@/integrations/supabase/client';
import TaskDialog from '@/components/layout/TaskDialog';
import { useSceneTask } from '@/components/layout/useSceneTask';
import GardenLearning from '@/components/crop-oracle/GardenLearning';
import FarmingMethods from '@/components/crop-oracle/FarmingMethods';
import { getDiscoveries, TOTAL_DISCOVERIES } from '@/lib/discoveryEvents';
import { Picture } from '@/components/layout/gardenPictures';

const OwnerProfile = lazy(() => import('./OwnerProfile'));

export default function Profile() {
  const [params] = useSearchParams();
  const [task, setTask] = useSceneTask(['learning', 'methods']);
  const { user } = useUser();
  const { signOut } = useAuth();
  const { isAdmin } = useAdminRole();
  const [cloudId, setCloudId] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setCloudId(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_, session) => setCloudId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const storage = useGardenStorage(cloudId);
  const saved = useSavedBedPlan(cloudId);
  const journal = usePlantedSpots(cloudId, JSON.stringify(saved.load.data?.plan), !!saved.load.data?.plan);
  const device = useQuery({ queryKey: ['device-transfer-plan'], queryFn: async () => readSavedBedPlan((await deviceRead<{ plan: unknown }>('bed-plan'))?.plan), retry: false });
  const nickname = useGardenToolRecord<string>('garden-name', '', cloudId);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { setName(nickname.value); }, [nickname.value]);
  const transfer = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      await transferDeviceGarden({ savePlan: plan => saved.save.mutateAsync(plan), saveSpot: (spotKey, draft) => journal.save.mutateAsync({ spotKey, draft }), saveFile: storage.saveFile, write: storage.write });
      setMessage('Your garden, photos, notes, and progress are saved in your account. The device copy is still here.');
    } catch (err) { setError(`${err instanceof Error ? err.message : 'The transfer did not finish.'} Your device copy is safe. Retry to finish the transfer.`); }
    finally { setBusy(false); }
  };
  if (params.get('maintenance') === 'true' && isAdmin && user) return <Suspense fallback={<PageLoading />}><OwnerProfile /></Suspense>;
  return <main className="profile-page">
    <PageHeader title="My garden & settings" />
    <div className="page-shell space-y-5 py-5">
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h2 className="section-title">Continue growing</h2>
        <ContinueGardenButton />
        <Link className="scene-button inline-flex gap-2" to="/crop-oracle"><Picture name="plan" />Open my garden plan</Link>
        <p className="text-base">You have explored {Math.min(getDiscoveries().length, TOTAL_DISCOVERIES)} of {TOTAL_DISCOVERIES} parts of this app.</p>
        <p className="text-base">{storage.device ? DEVICE_NOTICE : 'This garden is saved in your private account. Signing out opens the separate device garden.'}</p>
        <label className="block space-y-2"><span>My garden name</span><input aria-label="My garden name" value={name} maxLength={80} onChange={e => setName(e.target.value)} className="min-h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <button className="scene-button" disabled={!nickname.load.isSuccess || nickname.save.isPending} onClick={() => nickname.save.mutate(name.trim())}>Save garden name</button>
        {nickname.save.isSuccess && <p role="status">{storage.device ? 'Garden name saved on this device.' : 'Garden name saved in your account.'}</p>}
        {(nickname.save.isError || nickname.load.isError) && <p role="alert">{nickname.save.error?.message || nickname.load.error?.message}</p>}
      </section>
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h2 className="section-title">Open my garden on other devices</h2>
        <p>Signing in is optional. Every garden tool works without it.</p>
        {storage.device ? <Link className="scene-button scene-primary inline-flex" to="/auth">Sign in — optional</Link> : <>
          <p>{user?.firstName ? `Signed in as ${user.firstName}.` : 'You are signed in.'}</p>
          {device.isLoading ? <p role="status">Checking the device garden…</p> : device.isError ? <p role="alert">{device.error.message}</p> : device.data && <div className="rounded-xl bg-secondary p-4 space-y-3">
            <p>{saved.load.data?.plan ? 'There is a garden on this device and one in your account. Choose which to open. Copying the device garden replaces the current account garden and matching saved tool records.' : 'Copy this device’s saved garden, photos, notes, and progress to your account to use them elsewhere.'}</p>
            <button className="scene-button scene-primary" disabled={busy || !saved.load.isSuccess} onClick={transfer}>Use this device’s garden</button>
            {saved.load.data?.plan && <Link className="scene-button inline-flex" to="/crop-oracle">Open my account garden</Link>}
            <p className="text-sm">Nothing is uploaded until you choose the device garden. Keep the device copy until all photos and notes finish saving.</p>
          </div>}
          <button className="scene-button" disabled={busy} onClick={async () => { try { if (user) await signOut(); else await supabase.auth.signOut(); } catch { setError('Sign-out did not finish. Try again.'); } }}>Sign out</button>
        </>}
        {busy && <p role="status">Copying your garden and files…</p>}{message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
        {saved.load.isError && <p role="alert">{saved.load.error.message}</p>}
      </section>
      <Link className="scene-button inline-flex" to="/testing-docs">How the garden tools are checked</Link>
      <button className="scene-button gap-2" onClick={() => setTask('learning')}><Picture name="help" />Garden learning & journal</button>
      <button className="scene-button gap-2" onClick={() => setTask('methods')}><Picture name="story" />Farming methods & cultures</button>
      <TaskDialog open={!!task} first={task === 'methods' ? 'Choose one way of farming.' : 'Choose one lesson.'} then="Read it with a grown-up." firstPicture="story" thenPicture="grownup" title={task === 'methods' ? 'Farming methods & cultures' : 'Garden learning & journal'} onClose={() => setTask(null)}>{task === 'methods' ? <FarmingMethods /> : <GardenLearning />}</TaskDialog>
      {isAdmin && user && <Link className="scene-button inline-flex" to="/profile?maintenance=true">Owner maintenance</Link>}
    </div>
  </main>;
}