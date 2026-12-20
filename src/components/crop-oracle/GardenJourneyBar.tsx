import { JOURNEY_STEPS, gardenShortcuts, type JourneyStepId, type NextAction } from '@/lib/gardenJourney';
import FirstThen from '@/components/layout/FirstThen';
import { Picture, type PictureName } from '@/components/layout/gardenPictures';

/** The four garden steps in a row, each with its own picture. Any step can be tapped at any time. */
export function GardenJourneyBar({ selected, done, onSelect }: { selected: JourneyStepId; done: JourneyStepId[]; onSelect?: (step: JourneyStepId) => void }) {
  return (
    <nav aria-label="Garden steps">
      <ol className="journey-steps">
        {JOURNEY_STEPS.map(step => {
          const finished = done.includes(step.id);
          const content = <>
            <Picture name={step.id} className="h-6 w-6" /><span>{step.label}</span>
            {finished && <><Picture name="done" className="h-4 w-4 text-primary" /><span className="sr-only"> (done)</span></>}
            {/* The step in use is named in words, not shown by colour alone. */}
            {selected === step.id && <span className="journey-now">Now</span>}
          </>;
          return <li key={step.id}>{onSelect
            ? <button className="scene-button journey-step" aria-current={selected === step.id ? 'step' : undefined} onClick={() => onSelect(step.id)}>{content}</button>
            : <span className="scene-button journey-step" aria-current={selected === step.id ? 'step' : undefined}>{content}</span>}</li>;
        })}
      </ol>
    </nav>
  );
}

export interface JourneyButton { label: string; onClick: () => void; picture?: PictureName }

/** First / Then, then only the buttons that help with the chosen step. */
export function GardenJourneyNext({ next, onNext, stepLabel, actions, helpers, onAllTools }: {
  next: NextAction; onNext?: () => void; stepLabel: string; actions: JourneyButton[]; helpers: JourneyButton[]; onAllTools: () => void;
}) {
  return (
    <>
      <FirstThen first={next.text} then={next.then} firstPicture={next.action} thenPicture={next.thenPicture}
        action={onNext && <button className="scene-button scene-primary gap-2" onClick={onNext}><Picture name={next.action} />{next.button}</button>} />
      <nav className="journey-helpers" aria-label={`${stepLabel} step`}>
        {gardenShortcuts(actions, helpers).map(item => <button key={item.label} className="scene-button journey-helper gap-1.5" onClick={item.onClick}>{item.picture && <Picture name={item.picture} />}{item.label}</button>)}
        <button className="scene-button journey-helper gap-1.5" onClick={onAllTools}><Picture name="tools" />More tools</button>
      </nav>
    </>
  );
}
