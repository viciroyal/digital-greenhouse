import FarmingMethods from '@/components/crop-oracle/FarmingMethods';

interface EthericAntennaModuleProps {
  color: string;
  onUploadClick?: () => void;
}

const EthericAntennaModule = ({ color, onUploadClick }: EthericAntennaModuleProps) => <section className="space-y-4 text-foreground">
  <h2 className="section-title">Electroculture — ask for evidence</h2>
  <FarmingMethods ids={['electroculture']} />
  {onUploadClick && <button className="scene-button" onClick={onUploadClick}>Write what I learned in my journal</button>}
</section>;

export default EthericAntennaModule;
