import { useState } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import { Checkbox } from '@/components/ui/checkbox';
import BedSizeCalculator, { type BedCalculatorProps } from './BedSizeCalculator';

const JOBS = [
  { id: 'time', icon: '📅', title: 'Check when to plant', help: 'Read the seed packet and check the weather with a grown-up.' },
  { id: 'plants', icon: '🌱', title: 'Gather my seeds or small plants', help: 'Ask a grown-up to help find the plants in your plan.' },
  { id: 'soil', icon: '🪴', title: 'Get my garden space ready', help: 'Ask a grown-up to help choose soil and do any digging or mixing.' },
  { id: 'room', icon: '📏', title: 'Check room for my plants', help: 'Look at your plan together. Measure the space each plant needs.' },
  { id: 'water', icon: '💧', title: 'Get water and plant labels ready', help: 'Find a small watering can. Write each plant name on a label.' },
] as const;
export const BEFORE_PLANTING_JOB_COUNT = JOBS.length;

export default function BeforePlantingChecklist({ bed, checked, onCheckedChange, persistenceMessage, busy }: { busy?: boolean; persistenceMessage?: string; bed?: BedCalculatorProps; checked?: string[]; onCheckedChange?: (done: string[]) => void }) {
  const [localDone, setLocalDone] = useState<string[]>([]);
  const done = checked ?? localDone;
  const setDone = (update: (current: string[]) => string[]) => onCheckedChange ? onCheckedChange(update(done)) : setLocalDone(update);
  const allDone = done.length === JOBS.length;

  return (
    <section aria-labelledby="before-planting-title" className="my-6 rounded-2xl border border-border bg-card p-4 sm:p-6 text-foreground">
      <h3 id="before-planting-title" className="text-xl sm:text-2xl font-bubble">Before I plant</h3>
      {bed && <BedSizeCalculator {...bed} />}
      <p className="mt-2 text-base leading-relaxed">Do one job at a time. Tap the box when you finish. A grown-up can help!</p>
      <p role="status" className="my-3 text-base font-semibold" aria-live="polite">
        {done.length} of {JOBS.length} jobs done
      </p>
      <ul className="space-y-3">
        {JOBS.map((job, index) => (
          <li key={job.id} className={`rounded-xl border p-3 ${done.includes(job.id) ? 'border-primary bg-primary/10' : 'border-border bg-background'}`}>
            <div className="flex items-start gap-3">
              <Checkbox
                id={`before-planting-${job.id}`}
                checked={done.includes(job.id)}
                disabled={busy}
                onCheckedChange={(checked) => setDone(current => checked === true
                  ? current.includes(job.id) ? current : [...current, job.id]
                  : current.filter(id => id !== job.id))}
                aria-describedby={`before-planting-help-${job.id}`}
                className="h-11 w-11 rounded-xl"
              />
              <div className="min-w-0 flex-1 text-base leading-relaxed">
                <label htmlFor={`before-planting-${job.id}`} className="flex items-center min-h-11 cursor-pointer font-semibold">
                  <span><span aria-hidden="true">{job.icon} </span>{index + 1}. {job.title}</span>
                </label>
                <p id={`before-planting-help-${job.id}`} className="mt-1">{job.help}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {allDone && <p className="mt-4 rounded-xl bg-primary/10 p-3 text-base font-semibold">Great teamwork! Show your list to a grown-up. Decide together if today is a good day to plant.</p>}
      <p className="mt-3 text-base leading-relaxed">{persistenceMessage || 'You can untick a job to try it again. This list is not saved unless opened from your garden plan.'}</p>
    </section>
  );
}