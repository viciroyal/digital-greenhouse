import type { ReactNode } from 'react';
import { FARMING_METHODS } from '@/data/farmingMethods';
import { Picture, type PictureName } from '@/components/layout/gardenPictures';

function MethodPart({ picture, title, children, className = '' }: { picture: PictureName; title: string; children: ReactNode; className?: string }) {
  return <div className={`flex items-start gap-3 rounded-xl ${className}`}>
    <Picture name={picture} className="mt-1 h-6 w-6" />
    <div><h3 className="font-semibold">{title}</h3><div className="mt-1">{children}</div></div>
  </div>;
}

export default function FarmingMethods({ ids }: { ids?: readonly string[] }) {
  const methods = FARMING_METHODS.filter(m => !ids || ids.includes(m.id));
  return <section aria-label="Farming methods and cultures" className="space-y-3 text-base">
    <p>People around the world care for soil and plants in different ways. Open one card to read its story. A method may not work the same way in every garden.</p>
    {methods.map(method => <details key={method.id} className="rounded-xl border border-border bg-card p-4">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-xl font-bubble"><Picture name="story" className="h-6 w-6" />{method.name}</summary>
      <div className="mt-3 space-y-3">
        <MethodPart picture="details" title="Where it comes from"><p>{method.origin}</p></MethodPart>
        <MethodPart picture="story" title="The story"><p>{method.description}</p></MethodPart>
        <MethodPart picture="help" title="What to know"><p>{method.learn}</p></MethodPart>
        <MethodPart picture="grownup" title="Do this with a grown-up" className="bg-secondary p-3"><p>{method.activity}</p></MethodPart>
        <a className="inline-flex min-h-11 items-center gap-2 underline text-primary" href={method.source} target="_blank" rel="noopener noreferrer"><Picture name="grownup" />Read with a grown-up: {method.sourceName}</a>
      </div>
    </details>)}
  </section>;
}
