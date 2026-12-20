import { useNavigate } from 'react-router-dom';
import { useGardenNext } from '@/hooks/useGardenNext';
import FirstThen from '@/components/layout/FirstThen';
import { Picture } from '@/components/layout/gardenPictures';

/** Today's garden routine: the same First / Then card and one button back into the garden journey. */
export default function ContinueGardenButton({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const garden = useGardenNext();
  if (garden.error) return <p role="alert" className={`text-base ${className}`}>{garden.error} Open your garden plan to try again.</p>;
  if (garden.loading) return <p role="status" className={`text-base ${className}`}>Finding your garden…</p>;
  if (!garden.hasGarden || !garden.next) return (
    <FirstThen className={`text-left ${className}`} first="Pick your space, sunshine and plants." then="Choose your bed size." firstPicture="plan" thenPicture="bed"
      action={<button className="scene-button scene-primary w-full gap-2" onClick={() => navigate('/')}><Picture name="plan" />Start my garden</button>} />
  );
  return (
    <div className={`space-y-2 text-left ${className}`}>
      <p className="text-base font-semibold">Step {garden.stepNumber} of 4: {garden.stepLabel}</p>
      <FirstThen first={garden.next.text} then={garden.next.then} firstPicture={garden.next.action} thenPicture={garden.next.thenPicture}
        action={<button className="scene-button scene-primary w-full gap-2" onClick={() => navigate(garden.next.action === 'weekly' ? '/weekly-tasks' : `/crop-oracle?step=${garden.next.step}&task=${garden.next.action}`)}><Picture name={garden.next.action} />Continue my garden</button>} />
    </div>
  );
}
