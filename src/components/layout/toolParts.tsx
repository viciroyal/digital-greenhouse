import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Picture, type PictureName } from './gardenPictures';

/** One labeled part of a tool: a picture, a heading, then the words. Same look as the farming cards. */
export function ToolPart({ picture, title, children, className = '' }: { picture: PictureName; title: string; children: ReactNode; className?: string }) {
  return <section aria-label={title} className={`tool-part flex items-start gap-3 rounded-xl ${className}`}>
    <Picture name={picture} className="mt-1 h-6 w-6" />
    <div className="min-w-0 flex-1"><h4 className="text-lg font-semibold">{title}</h4><div className="mt-1 space-y-3 text-base leading-relaxed">{children}</div></div>
  </section>;
}

type PictureButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { picture: PictureName; chosen?: boolean; chosenWord?: string; primary?: boolean };

/** Every small button inside a tool: one picture, then its words. A chosen button also says "Chosen". */
export function PictureButton({ picture, chosen, chosenWord = 'Chosen', primary, className = '', children, ...props }: PictureButtonProps) {
  return <button type="button" {...props} aria-pressed={chosen === undefined ? props['aria-pressed'] : chosen}
    className={`scene-button justify-start gap-2 text-left ${primary ? 'scene-primary' : ''} ${className}`}>
    <Picture name={picture} /><span className="min-w-0 break-words">{children}</span>
    {chosen && <span aria-hidden="true" className="ml-auto inline-flex items-center gap-1 text-sm"><Picture name="chosen" className="h-4 w-4" />{chosenWord}</span>}
  </button>;
}

/** Opens or closes one part. The words always say which will happen. */
export function OpenCloseButton({ open, name, ...props }: Omit<PictureButtonProps, 'picture' | 'children'> & { open: boolean; name: string }) {
  return <PictureButton {...props} picture={open ? 'shut' : 'open'} aria-expanded={open}>{open ? `Close ${name}` : `Open ${name}`}</PictureButton>;
}

/** A line of words with its picture, for labels that are not buttons. */
export function PictureLine({ picture, children, className = '' }: { picture: PictureName; children: ReactNode; className?: string }) {
  return <p className={`flex items-start gap-2 ${className}`}><Picture name={picture} className="mt-0.5 h-5 w-5" /><span className="min-w-0">{children}</span></p>;
}
