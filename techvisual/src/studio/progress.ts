import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { touchDay } from '../platform/progress/model';

export function useStudioProgress() {
  const progress = useProgress();
  const update = useProgressUpdate();
  const complete = (id: string) => update(p => {
    const done = p.studio ?? [];
    if (done.includes(id)) return p;
    return touchDay({ ...p, studio: [...done, id] }, new Date());
  });
  return { done: progress.studio ?? [], complete };
}
