import { toast as show } from '@/hooks/use-toast';

type Options = { description?: string };
const say = (title: unknown, options?: Options, problem = false) =>
  show({ title: String(title), description: options?.description, variant: problem ? 'destructive' : 'default' });

/** Same calls as the old pop-up messages, shown in the one still message place instead. */
export const toast = Object.assign((title: unknown, options?: Options) => say(title, options), {
  success: (title: unknown, options?: Options) => say(title, options),
  info: (title: unknown, options?: Options) => say(title, options),
  warning: (title: unknown, options?: Options) => say(title, options),
  error: (title: unknown, options?: Options) => say(title, options, true),
});
