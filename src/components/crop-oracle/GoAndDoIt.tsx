import { JOURNEY_STEPS, type JourneyStepId } from '@/lib/gardenJourney';
import { Picture } from '@/components/layout/gardenPictures';

export interface GardenJob { text: string; bring: string; feel?: string; grownUp?: boolean; back: string }

/** One real garden job: leave the screen, do it, come back. Give a step, or a tool's own job. */
export default function GoAndDoIt({ step, job: ownJob, className = '' }: { step?: JourneyStepId; job?: GardenJob; className?: string }) {
  const job: GardenJob | undefined = ownJob ?? JOURNEY_STEPS.find(item => item.id === step)?.job;
  if (!job) return null;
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
