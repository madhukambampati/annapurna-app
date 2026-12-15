import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

/** Only a completed trace may change the model or earn credit. Observe the
 * actual rendered animations (including delayed steps), never a fixed timer.
 * With reduced motion or no Web Animations API the result is already visible. */
export function useVisualRun<T>(onFinish: (result: T) => void) {
  const visual = useRef<HTMLDivElement>(null);
  const [pending, start] = useState<T>();
  const finish = useEffectEvent(onFinish);

  useLayoutEffect(() => {
    if (pending === undefined) return;
    let active = true;
    const animations = visual.current?.getAnimations?.({ subtree: true }) ?? [];
    Promise.all(animations.map(a => a.finished)).then(() => {
      if (!active) return;
      start(undefined);
      finish(pending);
    }, () => {
      // Cancelling a CSS animation rejects its finished promise.
      if (active) start(undefined);
    });
    return () => { active = false; };
  }, [pending]);

  return { visual, pending, start };
}
