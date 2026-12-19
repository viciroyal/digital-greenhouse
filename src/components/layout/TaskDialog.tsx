import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Dialog, DialogPortal, DialogTitle, DialogDescription } from '@/components/ui/dialog';

/** One bounded task with its own scroll area; never nest task dialogs. */
export default function TaskDialog({ open, title, description = 'Make one change at a time. Close to return to your scene.', onClose, onBack, footer, children, printing = false }: {
  open: boolean; title: string; description?: string; onClose: () => void; onBack?: () => void;
  footer?: ReactNode; children: ReactNode; printing?: boolean;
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
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" />
      <DialogPrimitive.Content className="task-dialog" style={availableHeight ? { maxHeight: availableHeight - 16 } : undefined} onOpenAutoFocus={() => { returnFocus.current = document.activeElement as HTMLElement; }} onCloseAutoFocus={event => { event.preventDefault(); returnFocus.current?.focus(); }}>
        <div className="task-dialog-heading">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="text-xl sm:text-2xl font-bubble">{title}</DialogTitle>
            <div className="flex gap-2 shrink-0">
              {onBack && <button className="scene-button" onClick={onBack}>Back</button>}
              <DialogPrimitive.Close className="scene-button">Close</DialogPrimitive.Close>
            </div>
          </div>
          <DialogDescription className="mt-2 text-base text-muted-foreground">{description}</DialogDescription>
        </div>
        <div ref={scrollArea} className="task-dialog-body" data-testid="task-scroll-area">{children}</div>
        {footer && <div className="task-dialog-footer">{footer}</div>}
      </DialogPrimitive.Content>
    </DialogPortal>
  </Dialog>;
}