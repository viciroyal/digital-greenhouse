import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { Picture } from './gardenPictures';

/** Messages appear in one still place and stay until OK is pressed or the page changes. Nothing slides in or fades away. */
export default function CalmStatus() {
  const { toasts, dismiss } = useToast();
  const { pathname } = useLocation();
  useEffect(() => { dismiss(); }, [pathname]);
  const message = toasts.find(item => item.open !== false);
  if (!message) return null;
  const problem = message.variant === 'destructive';
  return (
    <div className="calm-status no-print" role={problem ? 'alert' : 'status'} onPointerDown={event => event.stopPropagation()}>
      {!problem && <Picture name="done" className="h-6 w-6 text-primary" />}
      <p className="flex-1 min-w-0 text-base"><strong>{message.title}</strong>{message.title && message.description ? ' ' : ''}{message.description}</p>
      <button type="button" className="scene-button" onClick={() => dismiss(message.id)}>OK</button>
    </div>
  );
}
