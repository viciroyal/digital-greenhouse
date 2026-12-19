import { JOURNEY_STEPS, type JourneyStepId, type NextAction } from '@/lib/gardenJourney';

/** The four garden steps in a row. Any step can be tapped at any time. */
export function GardenJourneyBar({ selected, done, onSelect }: { selected: JourneyStepId; done: JourneyStepId[]; onSelect?: (step: JourneyStepId) => void }) {
  return (
    <nav aria-label="Garden steps">
      <ol className="journey-steps">
        {JOURNEY_STEPS.map((step, index) => {
          const finished = done.includes(step.id);
          const content = <><span aria-hidden="true" className="journey-step-number">{finished ? '✓' : index + 1}</span><span>{step.label}</span>{finished && <span className="sr-only"> (done)</span>}</>;
          return <li key={step.id}>{onSelect
            ? <button className="scene-button journey-step" aria-current={selected === step.id ? 'step' : undefined} onClick={() => onSelect(step.id)}>{content}</button>
            : <span className="scene-button journey-step" aria-current={selected === step.id ? 'step' : undefined}>{content}</span>}</li>;
        })}
      </ol>
    </nav>
  );
}

export interface JourneyButton { label: string; onClick: () => void }

/** One next action, then only the buttons that help with the chosen step. */
export function GardenJourneyNext({ next, onNext, stepLabel, actions, helpers, onAllTools }: {
  next: NextAction; onNext?: () => void; stepLabel: string; actions: JourneyButton[]; helpers: JourneyButton[]; onAllTools: () => void;
}) {
  return (
    <>
      <section className="journey-next" aria-label="Next action">
        <p className="text-base flex-1"><strong>Next:</strong> {next.text}</p>
        {onNext && <button className="scene-button scene-primary" onClick={onNext}>{next.button}</button>}
      </section>
      <nav className="journey-helpers" aria-label={`${stepLabel} step`}>
        {actions.map(item => <button key={item.label} className="scene-button journey-main" onClick={item.onClick}>{item.label}</button>)}
        {helpers.map(item => <button key={item.label} className="scene-button journey-helper" onClick={item.onClick}>{item.label}</button>)}
        <button className="scene-button journey-helper" onClick={onAllTools}>All garden tools</button>
      </nav>
    </>
  );
}
