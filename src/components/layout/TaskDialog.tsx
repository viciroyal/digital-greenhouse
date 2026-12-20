import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Dialog, DialogPortal, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import FirstThen from './FirstThen';
import ReadAloudButton from './ReadAloudButton';
import { Picture, type PictureName } from './gardenPictures';

export const DEFAULT_WHAT_NEXT = 'Press Close. You go back to the page you were on.';

/**
 * One bounded task with its own scroll area; never nest task dialogs.
 * Every pop-up has the same order: story, First / Then, the job, What happens next, Close.
 */
export default function TaskDialog({ open, title, onClose, onBack, footer, children, printing = false, story,
  first = 'Do one thing here.', then = 'Press Close when you are done.', firstPicture, thenPicture = 'close', whatNext = DEFAULT_WHAT_NEXT }: {
  open: boolean; title: string; onClose: () => void; onBack?: () => void;
  footer?: ReactNode; children: ReactNode; printing?: boolean;
  /** Where the farming idea comes from; shown before First / Then. */
  story?: ReactNode;
  first?: string; then?: string; firstPicture?: PictureName; thenPicture?: PictureName; whatNext?: string;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  const scrollArea = useRef<HTMLDivElement | null>(null);
  const [availableHeight, setAvailableHeight] = useState<number | undefined>();
  useEffect(() => { if (scrollArea.current) scrollArea.current.scrollTop = 0; }, [title]);
  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () => setAvailableHeight(viewport?.height);
    resize(); viewport?.addEventListener('resize', resize);
    return () => viewport?.removeEventListener('resize', resize);
  }, []);
  if (printing) return <div className="task-print-content">{children}</div>;
  return <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
    <DialogPortal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/25" />
      <DialogPrimitive.Content className="task-dialog" style={availableHeight ? { maxHeight: availableHeight - 16 } : undefined} onOpenAutoFocus={() => { returnFocus.current = document.activeElement as HTMLElement; }} onCloseAutoFocus={event => { event.preventDefault(); returnFocus.current?.focus(); }}>
        <div className="task-dialog-heading">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="text-xl sm:text-2xl font-bubble">{title}</DialogTitle>
            <div className="flex gap-2 shrink-0">
              {onBack && <button className="scene-button gap-1.5" onClick={onBack}><Picture name="back" />Back</button>}
              <DialogPrimitive.Close className="scene-button gap-1.5"><Picture name="close" />Close</DialogPrimitive.Close>
            </div>
          </div>
          <DialogDescription className="sr-only">First: {first} Then: {then}</DialogDescription>
          <ReadAloudButton className="mt-2" heading={title} getRoot={() => scrollArea.current} />
        </div>
        <div ref={scrollArea} className="task-dialog-body" data-testid="task-scroll-area">
          {story && <div className="mb-3">{story}</div>}
          <FirstThen className="mb-4" first={first} then={then} firstPicture={firstPicture} thenPicture={thenPicture} />
          {children}
        </div>
        <p className="task-dialog-next"><strong>What happens next:</strong> {whatNext}</p>
        {footer && <div className="task-dialog-footer">{footer}</div>}
      </DialogPrimitive.Content>
    </DialogPortal>
  </Dialog>;
}
