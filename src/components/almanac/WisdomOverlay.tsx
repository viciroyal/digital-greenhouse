import { getWisdomByKey } from '@/data/ancestralPathData';
import { methodForWisdom } from '@/data/farmingMethods';
import FarmingMethods from '@/components/crop-oracle/FarmingMethods';
import TaskDialog from '@/components/layout/TaskDialog';

interface WisdomOverlayProps { wisdomKey: string | null; isOpen: boolean; onClose: () => void }
export default function WisdomOverlay({ wisdomKey, isOpen, onClose }: WisdomOverlayProps) {
  const wisdom = wisdomKey ? getWisdomByKey(wisdomKey) : null;
  if (!wisdom) return null;
  const method = methodForWisdom(wisdomKey);
  return <TaskDialog open={isOpen} title="Where this farming idea comes from" onClose={onClose}>
    {method ? <FarmingMethods ids={[method]} /> : <div className="space-y-4 text-base">
      <h3 className="section-title">{wisdom.sourceTitle}</h3>
      <p>{wisdom.civilizationOrigin}</p>
      <p className="rounded-xl bg-secondary p-3">This is an app-written learning reflection, not a verified quotation from {wisdom.sourceAuthor}. Cultural stories and creative analogies are not proof of a gardening method.</p>
      <p>{wisdom.wisdomQuote}</p><p><strong>Think together:</strong> {wisdom.reflectionPrompt}</p>
      {wisdom.deeperReading && <a className="scene-button inline-flex" href={wisdom.deeperReading} target="_blank" rel="noopener noreferrer">Read the source with a grown-up</a>}
    </div>}
  </TaskDialog>;
}
