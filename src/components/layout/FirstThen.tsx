import type { ReactNode } from 'react';
import { Picture, type PictureName } from './gardenPictures';

/** The same two boxes on every garden screen and pop-up: what to do first, and what comes after. */
export default function FirstThen({ first, then, firstPicture = 'start', thenPicture = 'done', action, className = '' }: {
  first: string; then: string; firstPicture?: PictureName; thenPicture?: PictureName; action?: ReactNode; className?: string;
}) {
  return (
    <section className={`first-then ${className}`} aria-label="First, then">
      <p className="first-then-box first-then-first"><Picture name={firstPicture} className="h-6 w-6" /><span><strong>First:</strong> {first}</span></p>
      <p className="first-then-box"><Picture name={thenPicture} className="h-6 w-6" /><span><strong>Then:</strong> {then}</span></p>
      {action}
    </section>
  );
}
