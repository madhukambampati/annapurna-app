import { useEffect, useRef } from 'react';
import { STAGES } from './types';

/** Scroll the strip itself, without moving the page or stealing keyboard focus. */
export function StageStrip({ current, highest, passed, go }: {
  current: number;
  highest: number;
  passed: (i: number) => boolean;
  go?: (i: number) => void;
}) {
  const row = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = row.current;
    const target = list?.children[current];
    if (!list || !target || list.scrollWidth <= list.clientWidth) return;
    const rect = target.getBoundingClientRect();
    list.scrollLeft += rect.left - list.getBoundingClientRect().left + (rect.width - list.clientWidth) / 2;
  }, [current]);

  return <ol ref={row} className="workshop-stages" aria-label="Learning steps">
    {STAGES.map((label, i) => {
      const active = i === current ? 'step' : undefined;
      const content = <>
        {i > highest && <svg width="13" height="14" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 0 1 8 0v3"/></svg>}
        {label}{passed(i) && <span aria-label=" complete"> ✓</span>}
      </>;
      return <li key={label} data-passed={passed(i)} aria-current={go ? undefined : active}>
        {go ? <button className="btn" type="button" disabled={i > highest} aria-current={active} onClick={() => go(i)}>{content}</button> : content}
      </li>;
    })}
  </ol>;
}
