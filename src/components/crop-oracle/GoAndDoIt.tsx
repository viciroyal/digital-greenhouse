import { JOURNEY_STEPS, type JourneyStepId } from '@/lib/gardenJourney';
import { Picture } from '@/components/layout/gardenPictures';

/** One real garden job for the step: leave the screen, do it, come back. */
export default function GoAndDoIt({ step, className = '' }: { step: JourneyStepId; className?: string }) {
  const job = JOURNEY_STEPS.find(item => item.id === step)!.job;
  return (
    <section className={`go-do ${className}`} aria-label="Go and do it">
      <h3 className="flex items-center gap-2 text-xl font-bubble"><Picture name="outside" className="h-6 w-6" />Go and do it</h3>
      <p><strong>Your job:</strong> {job.text}</p>
      <p><strong>Bring:</strong> {job.bring}</p>
      {job.feel && <p>{job.feel}</p>}
      {job.grownUp && <p className="flex items-center gap-2 font-semibold"><Picture name="grownup" />Grown-up help needed</p>}
      <p className="flex items-center gap-2 font-semibold"><Picture name="done" />{job.back}</p>
    </section>
  );
}
