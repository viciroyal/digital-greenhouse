import { useState } from 'react';
import { OpenCloseButton, PictureButton, PictureLine } from '@/components/layout/toolParts';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import JadamPanel from './JadamPanel';
import SavedSoilConfigs from '@/components/almanac/engines/soil/SavedSoilConfigs';

interface SoilLinkPanelProps {
  frequencyHz: number;
  environment: string;
  zoneColor: string;
  zoneName: string;
  bedWidth?: number;
  bedLength?: number;
}

const SoilLinkPanel = ({ frequencyHz, environment, zoneColor, zoneName, bedWidth = 0, bedLength = 0 }: SoilLinkPanelProps) => {
  const [open, setOpen] = useState(true);
  const [loadedConfig, setLoadedConfig] = useState<{ name: string; bed_width: number; bed_length: number } | null>(null);
  const [activeTab, setActiveTab] = useState<'master-mix' | 'jadam'>('master-mix');

  const { data: amendments } = useQuery({
    queryKey: ['soil-amendments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('soil_amendments')
        .select('*')
        .order('category');
      if (error) throw error;
      return data;
    },
  });

  const soilRecipe = amendments ?? [];
  const isPot = environment === 'pot';

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 text-base leading-relaxed">
      <OpenCloseButton open={open} name="soil details" onClick={() => setOpen(!open)} />
      {open && <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <PictureButton picture="soil" chosen={activeTab === 'master-mix'} onClick={() => setActiveTab('master-mix')}>Soil ingredients</PictureButton>
          <PictureButton picture="mix" chosen={activeTab === 'jadam'} onClick={() => setActiveTab('jadam')}>JADAM mixtures</PictureButton>
        </div>
        {activeTab === 'master-mix' && <div className="space-y-3">
          <p>This is a list to read. It does not give amounts for your bed.</p>
          <ul className="space-y-2">
            {soilRecipe.map(a => <li key={a.id} className="rounded-xl border border-border p-3">
              <p className="font-semibold">{a.name}</p>
              <p>Kind: {a.category}</p>
            </li>)}
          </ul>
          <PictureLine picture="test">For every item: check a soil test and the product label first.</PictureLine>
          <p>Match anything you add to the real planting area and the product directions.</p>
        </div>}
        <SavedSoilConfigs environment={isPot ? 'pot' : 'raised_bed'} bedWidth={bedWidth} bedLength={bedLength} selectedHz={frequencyHz} onLoad={config => { setLoadedConfig(config); setActiveTab('master-mix'); }} />
        {loadedConfig && <p role="status">Opened saved soil list: {loadedConfig.name}{loadedConfig.bed_width && loadedConfig.bed_length ? ` · ${loadedConfig.bed_width} × ${loadedConfig.bed_length} feet` : ''}. This does not change the size of your garden bed.</p>}
        {activeTab === 'jadam' && <JadamPanel frequencyHz={frequencyHz} zoneColor={zoneColor} zoneName={zoneName} environment={environment} />}
      </div>}
    </div>
  );
};

export default SoilLinkPanel;
