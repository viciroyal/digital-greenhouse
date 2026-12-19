import { useSearchParams } from 'react-router-dom';

export function useSceneTask(allowed: readonly string[]) {
  const [params, setParams] = useSearchParams();
  const value = params.get('task');
  const task = value && allowed.includes(value) ? value : null;
  const setTask = (next: string | null) => setParams(current => {
    const copy = new URLSearchParams(current);
    if (next) copy.set('task', next); else copy.delete('task');
    return copy;
  }, { replace: true });
  return [task, setTask] as const;
}