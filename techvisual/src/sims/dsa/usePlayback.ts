import { useCallback, useEffect, useState } from 'react';
import { completeLabTask } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';
import type { Lab } from '../../data/labs';

type Run<T> = {
  steps: T[];
  position: number;
  playing: boolean;
  commit?: () => void;
};

/** Applying a change happens once, on the last frame. Review and rewind are read-only. */
export function usePlayback<T>(lab: Lab) {
  const [run, setRun] = useState<Run<T>>();
  const [delay, setDelay] = useState(1250);
  const update = useProgressUpdate();
  const pass = (id: string) => update(p => completeLabTask(p, lab.id, id, lab.tasks.map(t => t.id), new Date()));
  const position = run?.position ?? 0;
  const last = (run?.steps.length ?? 1) - 1;
  const playing = !!run?.playing;
  function start(steps: T[], commit: () => void) {
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRun({ steps, position: 0, playing: animate, commit });
  }

  const seek = useCallback((index: number, play = false) => {
    if (!run || index < 0 || index > last) return;
    const finished = index === last;
    if (finished) run.commit?.();
    setRun({ ...run, position: index, playing: !finished && play, commit: finished ? undefined : run.commit });
  }, [run, last]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => seek(position + 1, true), delay);
    return () => window.clearTimeout(timer);
  }, [delay, playing, position, seek]);

  return {
    start, pass, clear: () => setRun(undefined),
    frame: run?.steps[position], beginning: run?.steps[0], finished: !!run && position === last,
    locked: !!run && position < last,
    controls: { position, last, playing, seek, delay, setDelay },
  };
}
