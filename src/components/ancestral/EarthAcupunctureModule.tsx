import FarmingMethods from '@/components/crop-oracle/FarmingMethods';

interface EarthAcupunctureModuleProps {
  color: string;
  onUploadClick?: () => void;
}

const EarthAcupunctureModule = ({ color, onUploadClick }: EarthAcupunctureModuleProps) => <section className="space-y-4 text-foreground">
  <h2 className="section-title">Earth acupuncture — tradition and evidence</h2>
  <FarmingMethods ids={['earth-acupuncture']} />
  {onUploadClick && <button className="scene-button" onClick={onUploadClick}>Write what I learned in my journal</button>}
</section>;

export default EarthAcupunctureModule;
