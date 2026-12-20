import { FARMING_METHODS } from '@/data/farmingMethods';
import { Picture } from '@/components/layout/gardenPictures';

export const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

/** The story comes first: the name of a way of farming, where it comes from, and one sentence. */
export default function StoryCard({ id }: { id: string }) {
  const method = FARMING_METHODS.find(item => item.id === id);
  if (!method) return null;
  return (
    <section className="story-card" aria-label="A farming story">
      <h4 className="flex items-center gap-2 text-lg font-semibold"><Picture name="story" className="h-6 w-6" />A farming story: {method.name}</h4>
      <p className="flex items-start gap-2"><Picture name="details" /><span><strong>Where it comes from:</strong> {method.origin}</span></p>
      <p>{firstSentence(method.description)}</p>
      <a className="no-read inline-flex min-h-11 items-center gap-2 underline text-primary" href={method.source} target="_blank" rel="noopener noreferrer"><Picture name="grownup" />Read with a grown-up: {method.sourceName}</a>
    </section>
  );
}
