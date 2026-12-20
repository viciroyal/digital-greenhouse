import { useGardenToolRecord } from '@/hooks/useGardenToolRecord';
import { Picture } from '@/components/layout/gardenPictures';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Trash2, FolderOpen, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/calmToast';
import { ENVIRONMENTS, FREQUENCY_PROTOCOLS, type EnvironmentType } from './soilConstants';

interface SoilConfig {
  id: string;
  name: string;
  environment: string;
  bed_width: number | null;
  bed_length: number | null;
  container_size: string | null;
  custom_gallons: number | null;
  frequency_hz: number | null;
  created_at: string;
}

interface SavedSoilConfigsProps {
  environment: EnvironmentType;
  bedWidth: number;
  bedLength: number;
  selectedHz: number | null;
  containerSize?: string;
  customGallons?: number;
  onLoad: (config: SoilConfig) => void;
}

const SavedSoilConfigs = ({
  environment,
  bedWidth,
  bedLength,
  selectedHz,
  containerSize,
  customGallons,
  onLoad,
}: SavedSoilConfigsProps) => {
  const store = useGardenToolRecord<SoilConfig[]>('soil-configs', []);
  const configs = store.value;
  const [isOpen, setIsOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const isSaving = store.save.isPending || !store.load.isSuccess;
  const handleSave = async () => {
    if (!saveName.trim()) { toast.error('Give these soil settings a name'); return; }
    try {
      await store.save.mutateAsync([{ id: crypto.randomUUID(), name: saveName.trim(), environment,
        bed_width: environment !== 'pot' ? bedWidth : null, bed_length: environment !== 'pot' ? bedLength : null,
        container_size: environment === 'pot' ? (containerSize || '5gal') : null,
        custom_gallons: environment === 'pot' ? (customGallons || null) : null,
        frequency_hz: selectedHz, created_at: new Date().toISOString() }, ...configs]);
      toast.success(store.device ? 'Soil settings saved on this device' : 'Soil settings saved in your account');
      setSaveName(''); setShowNameInput(false);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Soil settings not saved. Try again.'); }
  };
  const handleDelete = async (id: string, name: string) => {
    try { await store.save.mutateAsync(configs.filter(c => c.id !== id)); toast.success(`Removed "${name}"`); }
    catch (err) { toast.error(err instanceof Error ? err.message : 'Could not remove these settings.'); }
  };

  const envLabel = (env: string) => ENVIRONMENTS.find((e) => e.id === env)?.label || env;
  const hzLabel = (hz: number | null) => hz && FREQUENCY_PROTOCOLS[hz] ? `${FREQUENCY_PROTOCOLS[hz].name} ${hz}Hz` : '';



  return <section aria-label="Saved soil settings" className="mt-4 space-y-3 rounded-xl border border-border bg-card p-3 text-base text-foreground">
    {store.load.isError && <p role="alert">{store.load.error.message}</p>}
    <div className="flex flex-wrap gap-2">
      <button className="scene-button gap-2" onClick={() => setIsOpen(!isOpen)}><Picture name="open" />My saved soil settings ({configs.length})</button>
      <button className="scene-button gap-2" disabled={isSaving || store.load.isError} onClick={() => setShowNameInput(true)}><Picture name="save" />Save soil settings</button>
    </div>
    {showNameInput && <div className="space-y-2">
      <label className="block">Soil settings name<input aria-label="Soil settings name" value={saveName} maxLength={80} onChange={e => setSaveName(e.target.value)} className="w-full min-h-11 rounded-xl border border-border bg-background px-3" /></label>
      <button className="scene-button scene-primary gap-2" disabled={isSaving || store.load.isError} onClick={handleSave}><Picture name="save" />Save named soil settings</button>
      <button className="scene-button gap-2" onClick={() => setShowNameInput(false)}><Picture name="close" />Cancel soil save</button>
    </div>}
    {isOpen && <ul className="space-y-2">{configs.map(config => <li key={config.id} className="rounded-xl border border-border p-3 space-y-2">
      <button className="scene-button gap-2" disabled={isSaving} onClick={() => { onLoad(config); toast.success(`Loaded "${config.name}"`); }}><Picture name="open" />Load soil settings {config.name}</button>
      <p>{envLabel(config.environment)}{config.bed_width && config.bed_length ? ` · ${config.bed_width} × ${config.bed_length} ft` : ''}{config.container_size ? ` · ${config.container_size}` : ''}{config.frequency_hz ? ` · ${hzLabel(config.frequency_hz)}` : ''}</p>
      <button className="scene-button gap-2" disabled={isSaving} onClick={() => handleDelete(config.id, config.name)}><Picture name="remove" />Remove soil settings {config.name}</button>
    </li>)}</ul>}
    {isOpen && !configs.length && !store.load.isLoading && <p>No saved soil settings yet.</p>}
    <p>{store.device ? 'Soil settings stay on this device.' : 'Soil settings stay in your account.'}</p>
  </section>;
};

export default SavedSoilConfigs;
