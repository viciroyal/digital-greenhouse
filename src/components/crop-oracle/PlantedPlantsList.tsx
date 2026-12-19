import { useState } from 'react';
import { savedPlantingSpots, PHOTO_TYPES, MAX_PHOTO_BYTES, type SpotPlan } from '../../../supabase/functions/garden-bed-settings/plantedSpots';
import { type SavedBedPlan } from './savedBedPlan';
import { type BedPlant } from './bedEstimate';
import { feetAndInches } from './bedDiagram';
import { type SpotDraft, type usePlantedSpots } from '@/hooks/usePlantedSpots';
import { Checkbox } from '@/components/ui/checkbox';

export default function PlantedPlantsList({ plan, plants, journal, drafts, onDraftsChange, onMarkSpots }: {
  plan: SpotPlan | SavedBedPlan | null; plants: BedPlant[]; journal: ReturnType<typeof usePlantedSpots>;
  drafts: Record<string, SpotDraft>; onDraftsChange: (drafts: Record<string, SpotDraft>) => void; onMarkSpots: () => void;
}) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const spots = plan ? savedPlantingSpots(plan as SpotPlan) : [];
  const records = journal.load.data ?? [];
  const plantedCount = spots.filter(spot => records.some(r => r.spot_key === spot.key && r.planted)).length;
  const active = spots.find(s => s.key === activeKey);
  const record = active && records.find(r => r.spot_key === active.key);
  const draft = active ? drafts[active.key] ?? { planted: record?.planted ?? false, notes: record?.notes ?? '', photoPath: record?.photo_path ?? null } : null;
  const update = (change: Partial<SpotDraft>) => { onDraftsChange({ ...drafts, [active.key]: { ...draft, ...change } }); setMessage(''); setError(''); };
  const plantName = (id: string) => { const plant = plants.find(p => p.id === id); return plant?.common_name || plant?.name || 'Saved plant'; };
  const save = async () => {
    setMessage(''); setError('');
    try {
      await journal.save.mutateAsync({ spotKey: active.key, draft });
      const next = { ...drafts }; delete next[active.key]; onDraftsChange(next); setMessage('Spot saved. It will be here when you come back.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Spot not saved. Please try again.'); }
  };
  if (!journal.owner) return <p>Sign in to keep your planted list, photos, and notes.</p>;
  if (!plan || !spots.length) return <div className="space-y-3"><p>Mark the spots you want to plant, then tap Save bed settings. Your planted list will appear here.</p><button className="scene-button" onClick={onMarkSpots}>Mark plant spots</button></div>;
  return <section aria-label="Planted plants list" className="space-y-4 text-base">
    <p>Tick a spot only after you have planted it. Add a photo or a few words, then tap Save spot.</p>
    <p className="text-sm text-muted-foreground">{journal.device ? 'Your photos and notes stay in this browser. People using this browser can see them.' : 'Your photos and notes stay in your private account.'} This list uses your saved marks. Moving a spot makes a new planting job; old notes are not moved onto another plant.</p>
    {journal.load.isLoading ? <p role="status">Loading your planted list…</p> : journal.load.isError ? <div role="alert"><p>Your planted list did not load. Try again before making changes.</p><button className="scene-button" onClick={() => journal.load.refetch()}>Try again</button></div> : <>
      <p role="status" className="rounded-xl bg-secondary p-3 font-semibold">{plantedCount} of {spots.length} spots planted</p>
      {active && draft ? <article aria-label="Planting spot details" className="rounded-xl border border-border p-4 space-y-4">
        <button className="scene-button" disabled={journal.save.isPending} onClick={() => { setActiveKey(null); setMessage(''); setError(''); }}>Back to planted list</button>
        <h3 className="text-xl font-bubble">{plantName(active.plantId)} · Row {active.row}, column {active.column}</h3>
        <p>{feetAndInches(active.x)} from the left · {feetAndInches(active.y)} from the top</p>
        <label className="min-h-11 flex items-center gap-3"><Checkbox checked={draft.planted} onCheckedChange={checked => update({ planted: checked === true })} disabled={journal.save.isPending} />I planted this spot</label>
        {record?.planted_at && <p className="text-sm">Planted on {new Date(record.planted_at).toLocaleDateString()}</p>}
        <label className="block space-y-2"><span>My notes</span><textarea aria-label="My notes" className="w-full min-h-24 rounded-xl border border-border bg-background p-3" maxLength={2000} value={draft.notes} disabled={journal.save.isPending} onChange={e => update({ notes: e.target.value })} placeholder="What did you notice?" /></label>
        <label className="block space-y-2"><span>Add a plant photo</span><input className="block w-full min-h-11 text-sm" aria-label="Add a plant photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={journal.save.isPending} onChange={e => {
          const file = e.target.files?.[0]; if (!file) return;
          if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_BYTES) { setError('Choose a JPG, PNG, or WebP photo under 5 MB.'); e.target.value = ''; return; }
          update({ file });
        }} /><span className="block text-sm text-muted-foreground">JPG, PNG, or WebP · up to 5 MB. Ask a grown-up before taking photos.</span></label>
        {draft.file ? <p>Photo ready: {draft.file.name}</p> : draft.photoPath && record?.photoUrl ? <img className="w-full max-h-64 object-contain rounded-xl bg-secondary" src={record.photoUrl} alt={`My planted ${plantName(active.plantId)}, row ${active.row}, column ${active.column}`} /> : null}
        {(draft.file || draft.photoPath) && <button className="scene-button" disabled={journal.save.isPending} onClick={() => update({ file: undefined, photoPath: null })}>Remove photo</button>}
        <button className="scene-button scene-primary" disabled={journal.save.isPending} onClick={save}>{journal.save.isPending ? 'Saving spot…' : 'Save spot'}</button>
        {drafts[active.key] && <p className="text-sm">Changes not saved yet. Tap Save spot to keep them.</p>}
        {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
      </article> : <>
        <ul className="space-y-2" aria-label="Saved planting spots">{spots.slice(page * 12, page * 12 + 12).map(spot => {
          const r = records.find(record => record.spot_key === spot.key);
          return <li key={spot.key}><button className="w-full min-h-16 rounded-xl border border-border bg-card p-3 flex gap-3 text-left items-center" onClick={() => { setActiveKey(spot.key); setError(''); setMessage(''); }}>
            <span aria-hidden="true" className="text-xl text-primary">{r?.planted ? '✓' : '○'}</span>
            <span className="flex-1 min-w-0"><span className="block font-semibold">{plantName(spot.plantId)} · Row {spot.row}, column {spot.column}</span><span className="block text-sm text-muted-foreground">{r?.planted ? 'Planted' : 'Not planted yet'}{r?.notes ? ' · Notes' : ''}{drafts[spot.key] ? ' · Unsaved changes' : ''}</span></span>
            {r?.photoUrl && <img src={r.photoUrl} alt="Plant photo" className="h-12 w-12 object-cover rounded-lg shrink-0" />}
          </button></li>;
        })}</ul>
        {spots.length > 12 && <nav aria-label="Planting list pages" className="flex gap-3 items-center"><button className="scene-button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous spots</button><span>{page + 1} / {Math.ceil(spots.length / 12)}</span><button className="scene-button" disabled={(page + 1) * 12 >= spots.length} onClick={() => setPage(page + 1)}>Next spots</button></nav>}
      </>}
    </>}
  </section>;
}
