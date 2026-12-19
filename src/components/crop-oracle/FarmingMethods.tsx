import { FARMING_METHODS } from '@/data/farmingMethods';

export default function FarmingMethods({ ids }: { ids?: readonly string[] }) {
  const methods = FARMING_METHODS.filter(m => !ids || ids.includes(m.id));
  return <section aria-label="Farming methods and cultures" className="space-y-3 text-base">
    <p>People in many cultures teach us ways to care for soil, plants, and each other. These are short introductions, not recipes or promises about results.</p>
    {methods.map(method => <details key={method.id} className="rounded-xl border border-border bg-card p-4 space-y-2">
      <summary className="min-h-11 cursor-pointer text-xl font-bubble">{method.name} · {method.origin}</summary>
      <p className="font-semibold">Where it comes from: {method.origin}</p>
      <p>{method.description}</p><p>{method.learn}</p>
      <p className="rounded-xl bg-secondary p-3"><strong>Try learning together:</strong> {method.activity}</p>
      <a className="inline-flex min-h-11 items-center underline text-primary" href={method.source} target="_blank" rel="noopener noreferrer">Read with a grown-up: {method.sourceName}</a>
    </details>)}
  </section>;
}