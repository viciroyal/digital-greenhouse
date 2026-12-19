import FarmingMethods from '@/components/crop-oracle/FarmingMethods';

interface VedicFireModuleProps {
  color: string;
  onUploadClick?: () => void;
}

const VedicFireModule = ({ color, onUploadClick }: VedicFireModuleProps) => <section className="space-y-4 text-foreground">
  <h2 className="section-title">Agnihotra — learn about a tradition</h2>
  <FarmingMethods ids={['agnihotra']} />
  {onUploadClick && <button className="scene-button" onClick={onUploadClick}>Write what I learned in my journal</button>}
</section>;

export default VedicFireModule;
