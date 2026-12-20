import { useEffect, useSyncExternalStore } from 'react';
import { canReadAloud, collectReadableText, isReading, onReadingChange, readAloud, stopReading } from '@/lib/readAloud';
import { Picture } from './gardenPictures';

/** The same button on every page and pop-up. It only speaks when pressed, and stops when its screen goes away. */
export default function ReadAloudButton({ heading, getRoot, className = '' }: { heading: string; getRoot: () => ParentNode | null; className?: string }) {
  const reading = useSyncExternalStore(onReadingChange, isReading, () => false);
  useEffect(() => stopReading, []);
  if (!canReadAloud()) return null;
  return (
    <button type="button" className={`read-aloud-button ${className}`} aria-pressed={reading}
      onClick={() => reading ? stopReading() : readAloud(collectReadableText(getRoot(), heading))}>
      <Picture name={reading ? 'stop' : 'read'} />
      <span>{reading ? 'Stop reading' : 'Read it to me'}</span>
    </button>
  );
}
