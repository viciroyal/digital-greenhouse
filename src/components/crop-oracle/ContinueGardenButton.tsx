import { useNavigate } from 'react-router-dom';
import { useGardenNext } from '@/hooks/useGardenNext';

/** One button back into the garden journey, with the current step and next action. */
export default function ContinueGardenButton({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const garden = useGardenNext();
  if (garden.error) return <p role="alert" className={`text-base ${className}`}>{garden.error} Open your garden plan to try again.</p>;
  if (garden.loading) return <p role="status" className={`text-base ${className}`}>Finding your garden…</p>;
  if (!garden.hasGarden || !garden.next) return (
    <div className={`space-y-2 ${className}`}>
      <button className="scene-button scene-primary w-full" onClick={() => navigate('/')}>Start my garden</button>
      <p className="text-sm text-foreground">Step 1 Plan · Pick your space, sunshine and plants.</p>
    </div>
  );
  return (
    <div className={`space-y-2 ${className}`}>
      <button className="scene-button scene-primary w-full" onClick={() => navigate(garden.next.action === 'weekly' ? '/weekly-tasks' : `/crop-oracle?step=${garden.next.step}&task=${garden.next.action}`)}>Continue my garden</button>
      <p className="text-sm text-foreground">Step {garden.stepNumber} {garden.stepLabel} · {garden.next.text}</p>
    </div>
  );
}
